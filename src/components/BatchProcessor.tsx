'use client';

import { useState, useEffect } from 'react';
import { useImageProcessor, ImageFileStatus } from '../hooks/useImageProcessor';
import { ImageOperation } from '../types/image';
import { formatBytes } from '../utils/formatters';
import { downloadBlob } from '../utils/download';
import { DEFAULT_JPEG_QUALITY, FORMAT_LABELS, MIN_QUALITY, MAX_QUALITY, QUALITY_STEP } from '../constants/image';
import { MIME_ANY_IMAGE, MIME_IMAGE_PREFIX } from '../constants/mime';
import { useToast } from './UI/Toast';
import { useConfirm } from './UI/ConfirmDialog';
import { ImageUp, Images, Play, Check, Clock, XCircle } from 'lucide-react';

function FileRow({ fileStatus }: { fileStatus: ImageFileStatus }) {
    const { file, progress, status, result, error } = fileStatus;

    const download = () => {
        if (!result) return;
        downloadBlob(result.blob, result.fileName);
    };

    const originalSize = formatBytes(file.size);
    const resultSize = result ? formatBytes(result.blob.size) : '';
    // Negative means the output grew, so the sign follows the measurement rather than assuming a saving.
    const changePercent = result ? (file.size - result.blob.size) / file.size * 100 : null;
    const changeLabel = changePercent === null
        ? ''
        : `${changePercent >= 0 ? '−' : '+'}${Math.abs(changePercent).toFixed(1)}%`;

    return (
        <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-rule px-4 py-2.5 text-sm last:border-0 sm:grid-cols-[minmax(0,1fr)_4.5rem_6rem_4.5rem_3.5rem_4.5rem]">
            <div className="min-w-0 truncate font-medium text-ink" title={file.name}>{file.name}</div>

            {/* Size: read on its own line on narrow screens. */}
            <div className="text-right tabular-nums text-ink-soft">
                <span className="sm:hidden">Source </span>{originalSize}
            </div>

            <div className="col-span-2 sm:col-span-1 sm:px-1">
                {status === 'processing' && (
                    <div
                        className="busy-track"
                        role="progressbar"
                        aria-label={`Processing ${file.name}`}
                        aria-valuenow={Math.round(progress * 100)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div className="h-full rounded-full bg-accent transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
                    </div>
                )}
                {status === 'done' && (
                    <span className="flex items-center gap-1 font-semibold text-ok">
                        <Check size={14} aria-hidden="true" /> Done
                    </span>
                )}
                {status === 'pending' && (
                    <span className="flex items-center gap-1 text-ink-soft">
                        <Clock size={14} aria-hidden="true" /> Queued
                    </span>
                )}
                {status === 'error' && (
                    <span className="flex items-center gap-1 font-semibold text-bad" title={error}>
                        <XCircle size={14} aria-hidden="true" /> Error
                    </span>
                )}
            </div>

            <div className="text-right tabular-nums text-ink-soft">
                {status === 'done' && resultSize}
            </div>
            <div className="text-right font-semibold tabular-nums text-accent-ink">
                {status === 'done' && changeLabel}
            </div>
            <div className="text-right">
                {status === 'done' && (
                    <button className="btn btn-sm" onClick={download}>Save</button>
                )}
                {status === 'error' && (
                    <span className="text-xs text-bad" title={error}>Failed</span>
                )}
            </div>
        </li>
    );
}

export default function BatchProcessor() {
    const { files, addFiles, processQueue, errorMessage, clearError } = useImageProcessor();
    const { toast } = useToast();
    const { confirm } = useConfirm();
    const [drag, setDrag] = useState(false);
    const [jobType, setJobType] = useState<'compress' | 'convert'>('compress');

    useEffect(() => {
        if (errorMessage) {
            toast(errorMessage);
            clearError();
        }
    }, [errorMessage, toast, clearError]);

    const [format, setFormat] = useState<'jpeg' | 'png' | 'webp' | 'avif'>('jpeg');
    const [quality, setQuality] = useState(DEFAULT_JPEG_QUALITY);

    const handleFiles = (fileList: FileList | null) => {
        if (!fileList) return;
        addFiles(Array.from(fileList).filter(f => f.type.startsWith(MIME_IMAGE_PREFIX)));
    };

    const run = () => {
        let op: ImageOperation;
        if (jobType === 'convert') {
            op = { type: 'convert', format, options: { quality } };
        } else {
            if (format === 'png') {
                op = { type: 'png', options: {} };
            } else if (format === 'webp') {
                op = { type: 'webp', options: { quality } };
            } else {
                op = { type: 'jpeg', options: { quality } };
            }
        }
        processQueue(op);
    };

    const pendingCount = files.filter((f) => f.status === 'pending').length;
    const doneCount = files.filter((f) => f.status === 'done').length;

    return (
        <div className="pb-6">
            <div className="flex flex-col gap-1 pb-5 pt-7 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
                <h1 className="font-display text-3xl font-bold text-ink">
                    Batch
                </h1>
                <p className="max-w-sm text-pretty text-sm text-ink-soft">
                    One operation, applied to every file in the queue, one file at a time.
                </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
                <div className="space-y-4">
                    <label
                        htmlFor="batchFileInput"
                        data-dragging={drag}
                        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                        onDragLeave={() => setDrag(false)}
                        onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
                        className="dropzone group flex-col items-center gap-2 px-4 py-7 text-center"
                    >
                        <span
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-subtle text-accent-ink"
                            aria-hidden="true"
                        >
                            <ImageUp size={20} />
                        </span>
                        <span className="text-base font-semibold text-ink">Drop files here</span>
                        <span className="text-sm text-ink-soft">
                            or <span className="font-semibold text-accent-ink underline decoration-1 underline-offset-4 group-hover:decoration-2">click to browse</span>
                        </span>
                        <input
                            id="batchFileInput"
                            type="file"
                            multiple
                            className="sr-only"
                            accept={MIME_ANY_IMAGE}
                            onChange={e => handleFiles(e.target.files)}
                        />
                    </label>

                    <section aria-labelledby="batch-config" className="panel">
                        <div className="panel-head">
                            <h2 id="batch-config" className="panel-title">Configuration</h2>
                        </div>
                        <div className="space-y-4 p-4">
                            <div>
                                <span className="field-label mb-1.5 block" id="job-type-label">Job type</span>
                                <div className="seg" role="group" aria-labelledby="job-type-label">
                                    <button
                                        type="button"
                                        aria-pressed={jobType === 'compress'}
                                        onClick={() => { setJobType('compress'); setFormat('jpeg'); }}
                                    >
                                        Compress
                                    </button>
                                    <button
                                        type="button"
                                        aria-pressed={jobType === 'convert'}
                                        onClick={() => setJobType('convert')}
                                    >
                                        Convert
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="field-label mb-1.5 block" htmlFor="batch-format">Format</label>
                                <select
                                    value={format}
                                    onChange={e => setFormat(e.target.value as 'jpeg' | 'png' | 'webp' | 'avif')}
                                    id="batch-format"
                                >
                                    <option value="jpeg">{FORMAT_LABELS.jpeg}</option>
                                    <option value="png">{FORMAT_LABELS.png}</option>
                                    <option value="webp">{FORMAT_LABELS.webp}</option>
                                    {jobType === 'convert' && <option value="avif">{FORMAT_LABELS.avif}</option>}
                                </select>
                            </div>

                            {format !== 'png' && (
                                <div>
                                    <div className="mb-1 flex items-baseline justify-between gap-2">
                                        <label className="field-label" htmlFor="batch-quality">Quality</label>
                                        <span className="text-base font-bold tabular-nums text-accent-ink">
                                            {Math.round(quality * 100)}%
                                        </span>
                                    </div>
                                    <input
                                        id="batch-quality"
                                        type="range"
                                        min={MIN_QUALITY}
                                        max={MAX_QUALITY}
                                        step={QUALITY_STEP}
                                        value={quality}
                                        onChange={e => setQuality(+e.target.value)}
                                    />
                                </div>
                            )}

                            <button
                                className="btn-primary w-full"
                                disabled={pendingCount === 0}
                                onClick={run}
                            >
                                <Play size={14} fill="currentColor" aria-hidden="true" />
                                Start batch
                            </button>
                            <p className="text-xs text-ink-soft">
                                {files.length === 0
                                    ? 'Add files to enable the batch.'
                                    : `${pendingCount} of ${files.length} queued, ${doneCount} finished.`}
                            </p>
                        </div>
                    </section>
                </div>

                <section aria-labelledby="batch-queue" className="panel flex min-h-[22rem] flex-col overflow-hidden">
                    <div className="panel-head">
                        <h2 id="batch-queue" className="panel-title">Queue ({files.length})</h2>
                        {files.length > 0 && (
                            <button
                                className="btn-quiet btn-sm"
                                onClick={async () => {
                                    const confirmed = await confirm({
                                        title: 'Clear queue',
                                        message: 'Remove all files? This cannot be undone.',
                                        confirmLabel: 'Clear all',
                                        destructive: true,
                                    });
                                    if (confirmed) addFiles([]);
                                }}
                            >
                                Clear all
                            </button>
                        )}
                    </div>

                    {files.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-12 text-center">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-well text-ink-soft" aria-hidden="true">
                                <Images size={20} />
                            </span>
                            <p className="text-base font-semibold text-ink">Nothing in the queue</p>
                            <p className="max-w-xs text-sm text-ink-soft">
                                Add images with the drop area, then choose a job type and start the batch. Each file is
                                processed one at a time, so the browser stays responsive.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="hidden items-center gap-3 border-b border-rule bg-well px-4 py-1.5 sm:flex">
                                <div className="field-label flex-1">File</div>
                                <div className="field-label w-[4.5rem] text-right">Source</div>
                                <div className="field-label w-24 px-1">State</div>
                                <div className="field-label w-[4.5rem] text-right">Result</div>
                                <div className="field-label w-14 text-right">Change</div>
                                <div className="field-label w-[4.5rem] text-right">Action</div>
                            </div>
                            <ul className="max-h-[32rem] flex-1 overflow-y-auto">
                                {files.map((f) => <FileRow key={f.id} fileStatus={f} />)}
                            </ul>
                        </>
                    )}
                </section>
            </div>
        </div>
    );
}
