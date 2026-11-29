'use client';

import { useState, useEffect, useRef, MouseEvent, useMemo } from 'react';
import type { ImageFile, ResizeCropOptions, ImageOperationResult, CropData } from '../../types/image';
import BusyIndicator from '../BusyIndicator';
import Readout from '../UI/Readout';
import PreviewPanel from './PreviewPanel';
import { Download, Lock, Unlock } from 'lucide-react';
import { downloadBlob } from '../../utils/download';

interface ResizerCropperProps {
    imageFile: ImageFile | null;
    onProcess: (options: ResizeCropOptions) => void;
    isProcessing: boolean;
    operationResult: ImageOperationResult | null;
}

const MODE_LABELS = { resize: 'Resize', crop: 'Crop' } as const;

export default function ResizerCropper({ imageFile, onProcess, isProcessing, operationResult }: ResizerCropperProps) {
    const [width, setWidth] = useState(0);
    const [height, setHeight] = useState(0);
    const [aspectRatio, setAspectRatio] = useState(1);
    const [lockAspectRatio, setLockAspectRatio] = useState(true);
    const [resizeMode, setResizeMode] = useState<'resize' | 'crop'>('resize');

    const [crop, setCrop] = useState<CropData | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });
    const imageRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        if (imageFile) {
            setWidth(imageFile.width);
            setHeight(imageFile.height);
            setAspectRatio(imageFile.width / imageFile.height);
            setCrop(null);
        }
    }, [imageFile]);

    const handleWidthChange = (newWidth: number) => {
        setWidth(newWidth);
        if (lockAspectRatio && aspectRatio > 0) {
            setHeight(Math.round(newWidth / aspectRatio));
        }
    };

    const handleHeightChange = (newHeight: number) => {
        setHeight(newHeight);
        if (lockAspectRatio && aspectRatio > 0) {
            setWidth(Math.round(newHeight * aspectRatio));
        }
    };

    const getCoords = (e: MouseEvent) => {
        if (!imageRef.current) return { x: 0, y: 0, width: 0, height: 0 };
        const rect = imageRef.current.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top, width: rect.width, height: rect.height };
    };

    const handleMouseDown = (e: MouseEvent) => {
        if (resizeMode !== 'crop') return;
        e.preventDefault();
        const { x, y, width: imgW, height: imgH } = getCoords(e);
        if (x < 0 || x > imgW || y < 0 || y > imgH) return;
        setIsDragging(true);
        setStartPos({ x, y });
        setCrop({ x, y, width: 0, height: 0 });
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging || resizeMode !== 'crop') return;
        e.preventDefault();
        const { x, y, width: imgW, height: imgH } = getCoords(e);
        const currentX = Math.max(0, Math.min(x, imgW));
        const currentY = Math.max(0, Math.min(y, imgH));
        setCrop({
            x: Math.min(startPos.x, currentX),
            y: Math.min(startPos.y, currentY),
            width: Math.abs(currentX - startPos.x),
            height: Math.abs(currentY - startPos.y),
        });
    };

    const handleMouseUp = () => setIsDragging(false);

    const handleProcess = () => {
        if (!imageFile) return;
        let finalCrop: CropData | undefined = undefined;
        if (resizeMode === 'crop' && crop && crop.width > 0 && imageRef.current) {
            const scaleX = imageFile.width / imageRef.current.width;
            const scaleY = imageFile.height / imageRef.current.height;
            finalCrop = {
                x: Math.round(crop.x * scaleX),
                y: Math.round(crop.y * scaleY),
                width: Math.round(crop.width * scaleX),
                height: Math.round(crop.height * scaleY),
            };
        }
        onProcess({
            width: resizeMode === 'crop' && finalCrop ? finalCrop.width : width,
            height: resizeMode === 'crop' && finalCrop ? finalCrop.height : height,
            crop: finalCrop,
        });
    };

    const handleDownload = () => {
        if (!operationResult) return;
        downloadBlob(operationResult.blob, operationResult.fileName);
    };

    const resultUrl = useMemo(
        () => (operationResult ? URL.createObjectURL(operationResult.blob) : null),
        [operationResult]
    );
    useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

    if (!imageFile) return null;

    const selectionWidth = crop && imageRef.current
        ? Math.round(crop.width * (imageFile.width / imageRef.current.width))
        : 0;
    const selectionHeight = crop && imageRef.current
        ? Math.round(crop.height * (imageFile.height / imageRef.current.height))
        : 0;

    return (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
            <div className="space-y-4">
                <section aria-labelledby="resize-settings" className="panel">
                    <div className="panel-head">
                        <h2 id="resize-settings" className="panel-title">Settings</h2>
                        <span className="text-xs tabular-nums text-ink-soft">
                            Source {imageFile.width}&times;{imageFile.height} px
                        </span>
                    </div>

                    <div className="space-y-5 p-4">
                        <div className="seg" role="group" aria-label="Operation">
                            {(['resize', 'crop'] as const).map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => setResizeMode(m)}
                                    aria-pressed={resizeMode === m}
                                >
                                    {MODE_LABELS[m]}
                                </button>
                            ))}
                        </div>

                        {resizeMode === 'resize' && (
                            <div>
                                <div className="flex items-end gap-2">
                                    <div className="min-w-0 flex-1">
                                        <label htmlFor="width-input" className="field-label mb-1 block">Width (px)</label>
                                        <input
                                            id="width-input"
                                            type="number"
                                            min={1}
                                            value={width}
                                            onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setLockAspectRatio(!lockAspectRatio)}
                                        className={`icon-btn h-10 w-10 shrink-0 border-edge focus-visible:outline-offset-0 ${
                                            lockAspectRatio ? 'bg-accent-subtle text-accent-ink' : ''
                                        }`}
                                        aria-label={lockAspectRatio ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
                                        aria-pressed={lockAspectRatio}
                                        title={lockAspectRatio ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
                                    >
                                        {lockAspectRatio ? <Lock size={16} aria-hidden="true" /> : <Unlock size={16} aria-hidden="true" />}
                                    </button>
                                    <div className="min-w-0 flex-1">
                                        <label htmlFor="height-input" className="field-label mb-1 block">Height (px)</label>
                                        <input
                                            id="height-input"
                                            type="number"
                                            min={1}
                                            value={height}
                                            onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                                        />
                                    </div>
                                </div>
                                <p className="mt-2 text-sm text-ink-soft">
                                    Aspect ratio {lockAspectRatio ? 'locked to the source' : 'unlocked'}. PNG and WebP keep their format; other formats are saved as JPEG.
                                </p>
                            </div>
                        )}

                        {resizeMode === 'crop' && (
                            <div className="space-y-2">
                                <p className="text-sm font-semibold text-ink">Drag on the preview to select an area</p>
                                <p className="text-sm text-ink-soft">
                                    The selection is measured in source pixels, so the crop is always taken at full resolution.
                                </p>
                                <p className="text-sm font-semibold tabular-nums text-accent-ink" aria-live="polite">
                                    {selectionWidth > 0
                                        ? `Selection ${selectionWidth}×${selectionHeight} px`
                                        : 'No selection yet'}
                                </p>
                            </div>
                        )}

                        <button
                            className="btn-primary w-full"
                            onClick={handleProcess}
                            disabled={isProcessing || (resizeMode === 'crop' && (!crop || crop.width === 0))}
                        >
                            {isProcessing ? 'Processing…' : (resizeMode === 'crop' ? 'Apply crop' : 'Apply resize')}
                        </button>
                    </div>
                </section>

                {operationResult && (
                    <section aria-labelledby="resize-result" className="panel animate-enter">
                        <div className="panel-head">
                            <h2 id="resize-result" className="panel-title">
                                {resizeMode === 'crop' ? 'Crop result' : 'Resize result'}
                            </h2>
                        </div>
                        <div className="space-y-3 p-4">
                            <Readout
                                cells={[
                                    { label: 'Width', value: `${operationResult.width} px`, emphasis: true },
                                    { label: 'Height', value: `${operationResult.height} px`, emphasis: true },
                                ]}
                            />
                            <button className="btn w-full" onClick={handleDownload}>
                                <Download size={16} aria-hidden="true" />
                                <span className="truncate">{operationResult.fileName}</span>
                            </button>
                        </div>
                    </section>
                )}
            </div>

            <PreviewPanel
                showsResult={Boolean(resultUrl)}
                meta={resizeMode === 'crop' ? 'Drag to select' : `${width}×${height} px`}
            >
                {isProcessing ? (
                    <BusyIndicator label="Processing" detail={`${width}×${height} px`} />
                ) : resultUrl ? (
                    <img src={resultUrl} alt="Result" className="max-h-[26rem] max-w-full object-contain" />
                ) : (
                    <div className="relative inline-block max-w-full">
                        <img
                            ref={imageRef}
                            src={imageFile.objectUrl}
                            alt="Original"
                            className={`max-h-[24rem] max-w-full object-contain ${resizeMode === 'crop' ? 'cursor-crosshair' : ''}`}
                            draggable={false}
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                        />
                        {resizeMode === 'crop' && crop && (
                            <div
                                className="pointer-events-none absolute border-2 border-accent bg-accent/20 ring-1 ring-accent-fg/70"
                                style={{ left: crop.x, top: crop.y, width: crop.width, height: crop.height }}
                            >
                                <span className="absolute -left-1 -top-1 h-2.5 w-2.5 rounded-full border border-accent-fg bg-accent" />
                                <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full border border-accent-fg bg-accent" />
                            </div>
                        )}
                    </div>
                )}
            </PreviewPanel>
        </div>
    );
}
