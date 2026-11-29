'use client';

import { useState, useMemo, useEffect } from 'react';
import type { ImageFile, ConvertOptions, ImageOperationResult } from '../../types/image';
import BusyIndicator from '../BusyIndicator';
import Readout from '../UI/Readout';
import PreviewPanel from './PreviewPanel';
import { Download } from 'lucide-react';
import { formatBytes } from '../../utils/formatters';
import { downloadBlob } from '../../utils/download';
import { DEFAULT_CONVERT_QUALITY, FORMAT_LABELS, MIN_QUALITY, MAX_QUALITY, QUALITY_STEP } from '../../constants/image';

interface ConverterProps {
    imageFile: ImageFile | null;
    onConvert: (options: ConvertOptions) => void;
    isProcessing: boolean;
    operationResult: ImageOperationResult | null;
}

type Format = 'jpeg' | 'png' | 'webp' | 'avif';

const FORMAT_HELPERS: Record<Format, string> = {
    jpeg: 'Lossy. Wide compatibility. Best for photographs.',
    png: 'Lossless. Supports transparency. Best for graphics.',
    webp: 'Modern. About 30% smaller than JPEG. Supports transparency.',
    avif: 'Highest compression. Best-in-class for photos. Slower encoding.',
};

export default function Converter({ imageFile, onConvert, isProcessing, operationResult }: ConverterProps) {
    const [format, setFormat] = useState<Format>('jpeg');
    const [quality, setQuality] = useState(DEFAULT_CONVERT_QUALITY);

    const hasQuality = format === 'jpeg' || format === 'webp' || format === 'avif';

    const resultUrl = useMemo(
        () => (operationResult ? URL.createObjectURL(operationResult.blob) : null),
        [operationResult]
    );
    useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

    const handleConvert = () => {
        onConvert({ format, options: { quality } });
    };

    const handleDownload = () => {
        if (!operationResult) return;
        downloadBlob(operationResult.blob, operationResult.fileName);
    };

    if (!imageFile) return null;

    const changeNumber = operationResult
        ? (operationResult.blob.size - imageFile.file.size) / imageFile.file.size * 100
        : null;
    const change = changeNumber === null ? null : changeNumber.toFixed(1);
    const grew = changeNumber !== null && changeNumber > 0;

    return (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
            <div className="space-y-4">
                <section aria-labelledby="convert-settings" className="panel">
                    <div className="panel-head">
                        <h2 id="convert-settings" className="panel-title">Settings</h2>
                    </div>

                    <div className="space-y-5 p-4">
                        <div className="seg" role="group" aria-label="Target format">
                            {(['jpeg', 'png', 'webp', 'avif'] as const).map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    onClick={() => setFormat(f)}
                                    aria-pressed={format === f}
                                >
                                    {FORMAT_LABELS[f]}
                                </button>
                            ))}
                        </div>

                        <div>
                            {hasQuality && (
                                <>
                                    <div className="mb-1 flex items-baseline justify-between gap-3">
                                        <label className="text-sm font-semibold text-ink" htmlFor="convert-quality">Quality</label>
                                        <span className="text-base font-bold tabular-nums text-accent-ink">
                                            {Math.round(quality * 100)}%
                                        </span>
                                    </div>
                                    <input
                                        id="convert-quality"
                                        type="range"
                                        min={MIN_QUALITY}
                                        max={MAX_QUALITY}
                                        step={QUALITY_STEP}
                                        value={quality}
                                        onChange={e => setQuality(+e.target.value)}
                                        aria-describedby="convert-note"
                                    />
                                </>
                            )}
                            <p id="convert-note" className={`text-sm text-ink-soft ${hasQuality ? 'mt-1' : ''}`}>
                                {FORMAT_HELPERS[format]}
                            </p>
                        </div>

                        <button className="btn-primary w-full" onClick={handleConvert} disabled={isProcessing}>
                            {isProcessing ? 'Converting…' : 'Convert image'}
                        </button>
                    </div>
                </section>

                {operationResult && (
                    <section aria-labelledby="convert-result" className="panel animate-enter">
                        <div className="panel-head">
                            <h2 id="convert-result" className="panel-title">Result</h2>
                            <span className="chip chip-accent">{FORMAT_LABELS[format]}</span>
                        </div>
                        <div className="space-y-3 p-4">
                            <Readout
                                cells={[
                                    { label: 'Original', value: formatBytes(imageFile.file.size) },
                                    { label: 'Converted', value: formatBytes(operationResult.blob.size), emphasis: true },
                                ]}
                                delta={`${grew ? '+' : '−'}${Math.abs(Number(change))}%`}
                                deltaLabel={`${Math.abs(Number(change))} percent ${grew ? 'larger' : 'smaller'} than the original`}
                            />
                            <button className="btn w-full" onClick={handleDownload}>
                                <Download size={16} aria-hidden="true" />
                                <span className="truncate">{operationResult.fileName}</span>
                            </button>
                            <p className="text-xs text-ink-soft">
                                {operationResult.width}&times;{operationResult.height} pixels, unchanged from the source.
                            </p>
                        </div>
                    </section>
                )}
            </div>

            <PreviewPanel
                showsResult={Boolean(operationResult)}
                meta={`${imageFile.width}×${imageFile.height} px`}
            >
                {isProcessing ? (
                    <BusyIndicator label="Converting" detail={FORMAT_LABELS[format]} />
                ) : resultUrl ? (
                    <img src={resultUrl} alt="Converted result" className="max-h-[26rem] max-w-full object-contain" />
                ) : (
                    <img src={imageFile.objectUrl} alt="Original image preview" className="max-h-[26rem] max-w-full object-contain" />
                )}
            </PreviewPanel>
        </div>
    );
}
