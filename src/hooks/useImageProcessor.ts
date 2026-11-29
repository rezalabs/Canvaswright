'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ImageWorkerAction, ImageWorkerEvent, ImageOperation, CompressionResult, ImageOperationResult, SafetyResult, FaviconResult, ImageFileStatus } from '../types/image';
import { useSharedImageFile } from './useSharedImageFile.ts';
import { WORKER_TIMEOUT_MS } from '../constants/image';
import { logger } from '../utils/logger';

function isSvgFile(file: File): boolean {
    return file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
}

/**
 * Rasterizes an SVG file to a PNG File on the main thread.
 * createImageBitmap does not support SVG blobs reliably in Web Workers across all browsers
 * (Firefox does not support it at all). Using Image + HTMLCanvasElement on the main thread
 * is the only cross-browser approach.
 */
function rasterizeSvg(file: File): Promise<File> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            const w = img.naturalWidth || 800;
            const h = img.naturalHeight || 800;
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                URL.revokeObjectURL(url);
                reject(new Error('Canvas context unavailable for SVG rasterization'));
                return;
            }
            ctx.drawImage(img, 0, 0);
            canvas.toBlob(blob => {
                URL.revokeObjectURL(url);
                if (!blob) {
                    reject(new Error('Failed to rasterize SVG to PNG'));
                    return;
                }
                const pngName = file.name.replace(/\.svg$/i, '') + '.png';
                resolve(new File([blob], pngName, { type: 'image/png' }));
            }, 'image/png');
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Failed to load SVG for rasterization'));
        };
        img.src = url;
    });
}

export type { ImageFileStatus };

type BatchQueueItem = { file: File; operation: ImageOperation; fileId: string };

export function useImageProcessor() {
    const { imageFile, setImageFile } = useSharedImageFile();
    const [isProcessing, setIsProcessing] = useState(false);
    const [compressionResults, setCompressionResults] = useState<CompressionResult[] | null>(null);
    const [operationResult, setOperationResult] = useState<ImageOperationResult | null>(null);
    const [safetyResult, setSafetyResult] = useState<SafetyResult | null>(null);
    const [faviconResults, setFaviconResults] = useState<FaviconResult[] | null>(null);

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [files, setFiles] = useState<Map<string, ImageFileStatus>>(new Map());

    const workerRef = useRef<Worker | undefined>(undefined);
    const processingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    // Tracks the object URL of the currently displayed image so it can be
    // revoked when a new image is loaded, preventing object URL leaks.
    const currentObjectUrlRef = useRef<string | null>(null);

    // Tracks the ID of the most recently dispatched single operation.
    // When a response arrives, it is discarded if it does not match.
    const currentOpIdRef = useRef(0);
    // FIFO queue of dispatched op IDs, mirrors the worker's message queue
    // so we can match each response to the op that produced it.
    const opIdQueueRef = useRef<number[]>([]);

    // Incremented on every addFile call; captured in the onload closure so
    // stale loads from superseded files do not overwrite newer state.
    const loadGenerationRef = useRef(0);

    // Pending batch items dispatched one at a time to avoid flooding the worker.
    const batchQueueRef = useRef<BatchQueueItem[]>([]);

    const clearProcessingTimeout = () => {
        if (processingTimeoutRef.current) {
            clearTimeout(processingTimeoutRef.current);
            processingTimeoutRef.current = null;
        }
    };

    // Sends the next queued batch item to the worker, if any remain.
    const dispatchNextBatchItem = useCallback(() => {
        const next = batchQueueRef.current.shift();
        if (!next) return;

        if (!workerRef.current) {
            setFiles(prev => {
                const updated = new Map(prev);
                const current = updated.get(next.fileId);
                if (current) {
                    updated.set(next.fileId, {
                        ...current,
                        status: 'error',
                        error: 'Image processing worker is not available. Please refresh the page.',
                    });
                }
                return updated;
            });
            return;
        }

        setFiles(prev => {
            const updated = new Map(prev);
            const current = updated.get(next.fileId);
            if (current) {
                updated.set(next.fileId, { ...current, status: 'processing', progress: 0 });
            }
            return updated;
        });

        workerRef.current.postMessage({
            type: 'PROCESS_BATCH',
            payload: { file: next.file, operation: next.operation, fileId: next.fileId },
        } satisfies ImageWorkerAction);
    }, []);

    useEffect(() => {
        let worker: Worker | undefined;
        try {
            worker = workerRef.current = new Worker(
                new URL('../workers/image-worker.ts', import.meta.url)
            );

            const handleWorkerMessage = (event: MessageEvent<ImageWorkerEvent>) => {
                const { data } = event;

                if (data.type !== 'BATCH_PROGRESS' && data.type !== 'BATCH_COMPLETE') {
                    clearProcessingTimeout();
                }

                if (data.type === 'SINGLE_COMPRESSION_COMPLETE') {
                    const responseOpId = opIdQueueRef.current.shift();
                    if (responseOpId === currentOpIdRef.current) {
                        setCompressionResults([data.payload]);
                        setIsProcessing(false);
                    }
                } else if (data.type === 'SINGLE_OPERATION_COMPLETE') {
                    const responseOpId = opIdQueueRef.current.shift();
                    if (responseOpId === currentOpIdRef.current) {
                        setOperationResult(data.payload);
                        setIsProcessing(false);
                    }
                } else if (data.type === 'SINGLE_SAFETY_COMPLETE') {
                    const responseOpId = opIdQueueRef.current.shift();
                    if (responseOpId === currentOpIdRef.current) {
                        setSafetyResult(data.payload);
                        setIsProcessing(false);
                    }
                } else if (data.type === 'SINGLE_FAVICON_COMPLETE') {
                    const responseOpId = opIdQueueRef.current.shift();
                    if (responseOpId === currentOpIdRef.current) {
                        setFaviconResults(data.payload);
                        setIsProcessing(false);
                    }
                } else if (data.type === 'ERROR') {
                    logger.error('Worker error received', {
                        message: data.payload.message,
                        fileId: data.payload.fileId,
                    });
                    opIdQueueRef.current = [];

                    if (data.payload.fileId) {
                        // Batch error: mark the file, then continue the queue
                        setFiles(prev => {
                            const updated = new Map(prev);
                            const current = updated.get(data.payload.fileId!);
                            if (current) {
                                updated.set(data.payload.fileId!, {
                                    ...current,
                                    status: 'error',
                                    error: data.payload.message,
                                });
                            }
                            return updated;
                        });
                        dispatchNextBatchItem();
                    } else {
                        setIsProcessing(false);
                        setErrorMessage(data.payload.message);
                    }
                } else if (data.type === 'BATCH_PROGRESS') {
                    setFiles(prev => {
                        const updated = new Map(prev);
                        const current = updated.get(data.payload.fileId);
                        if (current) {
                            updated.set(data.payload.fileId, {
                                ...current,
                                status: 'processing',
                                progress: data.payload.progress,
                            });
                        }
                        return updated;
                    });
                } else if (data.type === 'BATCH_COMPLETE') {
                    setFiles(prev => {
                        const updated = new Map(prev);
                        const current = updated.get(data.payload.fileId);
                        if (current) {
                            updated.set(data.payload.fileId, {
                                ...current,
                                status: 'done',
                                progress: 1,
                                result: data.payload.result,
                            });
                        }
                        return updated;
                    });
                    dispatchNextBatchItem();
                }
            };

            const handleWorkerError = (event: ErrorEvent) => {
                logger.error('Worker runtime error', { message: event.message });
                clearProcessingTimeout();
                opIdQueueRef.current = [];
                batchQueueRef.current = [];
                setIsProcessing(false);
                setErrorMessage(event.message || 'Failed to initialize image processing worker. Please refresh the page.');
            };

            worker.addEventListener('message', handleWorkerMessage);
            worker.addEventListener('error', handleWorkerError);
        } catch (e) {
            logger.error('Failed to create image processing worker', { cause: (e as Error).message });
            setErrorMessage('Failed to initialize image processing. Please refresh the page.');
        }

        return () => {
            clearProcessingTimeout();
            worker?.terminate();
        };
    }, [dispatchNextBatchItem]);

    const addFile = useCallback(async (file: File) => {
        const previousObjectUrl = currentObjectUrlRef.current;
        const objectUrl = URL.createObjectURL(file);
        loadGenerationRef.current += 1;
        const thisGeneration = loadGenerationRef.current;

        const image = new Image();
        image.onload = () => {
            // Discard if a newer file was selected before this one finished loading
            if (thisGeneration !== loadGenerationRef.current) {
                URL.revokeObjectURL(objectUrl);
                return;
            }
            if (previousObjectUrl) URL.revokeObjectURL(previousObjectUrl);
            currentObjectUrlRef.current = objectUrl;
            setImageFile({ file, objectUrl, width: image.naturalWidth, height: image.naturalHeight });
            setCompressionResults(null);
            setOperationResult(null);
            setSafetyResult(null);
            setFaviconResults(null);
        };
        image.onerror = () => {
            if (thisGeneration !== loadGenerationRef.current) {
                URL.revokeObjectURL(objectUrl);
                return;
            }
            URL.revokeObjectURL(objectUrl);
            logger.warn('Failed to load image file into preview', {
                fileName: file.name,
                fileType: file.type,
                fileSize: file.size,
            });
            setErrorMessage(`Failed to load "${file.name}". The file may be corrupted or an unsupported format.`);
        };
        image.src = objectUrl;
    }, [setImageFile]);

    const processImage = useCallback(async (file: File, operation: ImageOperation) => {
        if (!workerRef.current) {
            setErrorMessage('Image processing worker is not available. Please refresh the page.');
            return;
        }

        setIsProcessing(true);

        // SVG files must be rasterized on the main thread before being sent to the worker.
        // createImageBitmap does not support SVG blobs reliably across browsers in workers.
        // The 'svg' compression operation is text-based, and the safety check reads the
        // file's own bytes, so neither needs a bitmap.
        const needsBitmap = operation.type !== 'svg' && operation.type !== 'safety-check';
        let fileToProcess = file;
        if (isSvgFile(file) && needsBitmap) {
            try {
                fileToProcess = await rasterizeSvg(file);
            } catch (e) {
                setIsProcessing(false);
                setErrorMessage(`Failed to rasterize SVG: ${(e as Error).message}`);
                return;
            }
        }

        currentOpIdRef.current += 1;
        opIdQueueRef.current.push(currentOpIdRef.current);

        clearProcessingTimeout();
        processingTimeoutRef.current = setTimeout(() => {
            logger.error('Worker operation timed out', {
                fileName: file.name,
                fileSize: file.size,
                operationType: operation.type,
            });
            opIdQueueRef.current = [];
            setIsProcessing(false);
            setErrorMessage('The operation timed out. The worker is not responding. Please try again or check your browser console.');
        }, WORKER_TIMEOUT_MS);

        workerRef.current?.postMessage({
            type: 'PROCESS_SINGLE',
            payload: { file: fileToProcess, operation },
        } satisfies ImageWorkerAction);
    }, []);

    const addFiles = (fileList: File[]) => {
        // Clear any pending batch queue so the worker stops after its current item
        batchQueueRef.current = [];
        const newFiles = new Map<string, ImageFileStatus>();
        for (const file of fileList) {
            const id = `${file.name}-${file.lastModified}`;
            newFiles.set(id, { id, file, progress: 0, status: 'pending' });
        }
        setFiles(newFiles);
    };

    const processQueue = useCallback(async (operation: ImageOperation) => {
        const items: BatchQueueItem[] = [];

        for (const f of files.values()) {
            if (f.status !== 'pending') continue;

            let fileToProcess = f.file;
            if (isSvgFile(f.file) && operation.type !== 'svg' && operation.type !== 'safety-check') {
                try {
                    fileToProcess = await rasterizeSvg(f.file);
                } catch (e) {
                    setFiles(prev => {
                        const updated = new Map(prev);
                        const current = updated.get(f.id);
                        if (current) {
                            updated.set(f.id, {
                                ...current,
                                status: 'error',
                                error: `Failed to rasterize SVG: ${(e as Error).message}`,
                            });
                        }
                        return updated;
                    });
                    continue;
                }
            }

            items.push({ file: fileToProcess, operation, fileId: f.id });
        }

        if (items.length === 0) return;

        if (!workerRef.current) {
            setFiles(prev => {
                const updated = new Map(prev);
                items.forEach(item => {
                    const current = updated.get(item.fileId);
                    if (current) {
                        updated.set(item.fileId, {
                            ...current,
                            status: 'error',
                            error: 'Image processing worker is not available. Please refresh the page.',
                        });
                    }
                });
                return updated;
            });
            return;
        }

        // Dispatch only the first item; the rest are queued and sent
        // one at a time as each BATCH_COMPLETE arrives.
        const [first, ...rest] = items;
        batchQueueRef.current = rest;

        setFiles(prev => {
            const updated = new Map(prev);
            const current = updated.get(first.fileId);
            if (current) {
                updated.set(first.fileId, { ...current, status: 'processing', progress: 0 });
            }
            return updated;
        });

        workerRef.current.postMessage({
            type: 'PROCESS_BATCH',
            payload: { file: first.file, operation: first.operation, fileId: first.fileId },
        } satisfies ImageWorkerAction);
    }, [files]);

    const clearResults = useCallback(() => {
        setCompressionResults(null);
        setOperationResult(null);
        setSafetyResult(null);
        setFaviconResults(null);
    }, []);

    const clearError = useCallback(() => {
        setErrorMessage(null);
    }, []);

    return {
        imageFile,
        addFile,
        processImage,
        isProcessing,
        compressionResults,
        operationResult,
        safetyResult,
        faviconResults,
        clearResults,
        errorMessage,
        clearError,
        files: Array.from(files.values()),
        addFiles,
        processQueue,
    };
}
