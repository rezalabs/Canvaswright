'use client';

import { useState, useEffect, useMemo } from 'react';
import { formatBytes } from '../../utils/formatters';
import { downloadBlob } from '../../utils/download';
import { DEFAULT_JPEG_QUALITY, DEFAULT_WEBP_QUALITY, FORMAT_LABELS, MIN_QUALITY, MAX_QUALITY, QUALITY_STEP } from '../../constants/image';
import { MIME_SVG } from '../../constants/mime';
import type { ImageFile, CompressionResult } from '../../types/image';
import BusyIndicator from '../BusyIndicator';
import Readout from '../UI/Readout';
import PreviewPanel from './PreviewPanel';
import { Download, TrendingDown, TrendingUp } from 'lucide-react';

interface CompressorProps {
    imageFile: ImageFile | null;
    compressionResults: CompressionResult | CompressionResult[] | null;
    onCompress: (type: 'jpeg' | 'png' | 'webp' | 'svg', options?: any) => void;
    isProcessing: boolean;
}

type CompressionMode = 'jpeg' | 'png' | 'webp' | 'svg';

const MODE_NOTES: Record<CompressionMode, string> = {
    jpeg: 'Lossy. Artifacts appear below roughly 70% quality.',
    png: 'Re-encodes as a lossless PNG. Original file structure and metadata are discarded.',
    webp: 'Lossy, roughly 30% smaller than JPEG at equivalent quality.',
    svg: 'Strips metadata, comments, and whitespace without affecting path data.',
};

export default function Compressor({ imageFile, compressionResults, onCompress, isProcessing }: CompressorProps) {
    const [mode, setMode] = useState<CompressionMode>('jpeg');

    const [jpegQuality, setJpegQuality] = useState(DEFAULT_JPEG_QUALITY);
    const [webpQuality, setWebpQuality] = useState(DEFAULT_WEBP_QUALITY);

    const activeResult = Array.isArray(compressionResults) ? compressionResults[0] : compressionResults;

    const resultUrl = useMemo(
        () => (activeResult ? URL.createObjectURL(activeResult.blob) : null),
        [activeResult]
    );
    useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

    useEffect(() => {
        if (imageFile?.file.type === MIME_SVG) {
            setMode('svg');
        } else if (imageFile && mode === 'svg') {
            setMode('jpeg');
        }
    }, [imageFile, mode]);

    const handleCompress = () => {
        switch (mode) {
            case 'jpeg': onCompress('jpeg', { quality: jpegQuality }); break;
            case 'webp': onCompress('webp', { quality: webpQuality }); break;
            case 'png': onCompress('png'); break;
            case 'svg': onCompress('svg'); break;
        }
    };

    const handleDownload = () => {
        if (!activeResult) return;
        downloadBlob(activeResult.blob, activeResult.fileName);
    };

    if (!imageFile) return null;

    const savingsNumber = activeResult
        ? (imageFile.file.size - activeResult.blob.size) / imageFile.file.size * 100
        : null;
    const savings = savingsNumber === null ? null : savingsNumber.toFixed(1);
    const grew = savingsNumber !== null && savingsNumber < 0;

    const quality = mode === 'webp' ? webpQuality : jpegQuality;
    const setQuality = mode === 'webp' ? setWebpQuality : setJpegQuality;
    const showQuality = mode === 'jpeg' || mode === 'webp';
    const qualityId = `${mode}-quality`;

    return (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
            <div className="space-y-4">
                <section aria-labelledby="compress-settings" className="panel">
                    <div className="panel-head">
                        <h2 id="compress-settings" className="panel-title">Settings</h2>
                    </div>

                    <div className="space-y-5 p-4">
                        <div className="seg" role="group" aria-label="Output format">
                            {(['jpeg', 'png', 'webp', 'svg'] as const).map((m) => {
                                const disabled = imageFile.file.type !== MIME_SVG && m === 'svg';
                                return (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => setMode(m)}
                                        disabled={disabled}
                                        aria-pressed={mode === m}
                                    >
                                        {FORMAT_LABELS[m]}
                                    </button>
                                );
                            })}
                        </div>

                        {showQuality && (
                            <div>
                                <div className="mb-1 flex items-baseline justify-between gap-3">
                                    <label className="text-sm font-semibold text-ink" htmlFor={qualityId}>Quality</label>
                                    <span className="text-base font-bold tabular-nums text-accent-ink">
                                        {Math.round(quality * 100)}%
                                    </span>
                                </div>
                                <input
                                    id={qualityId}
                                    type="range"
                                    min={MIN_QUALITY}
                                    max={MAX_QUALITY}
                                    step={QUALITY_STEP}
                                    value={quality}
                                    onChange={e => setQuality(+e.target.value)}
                                    aria-describedby={`${qualityId}-note`}
                                />
                                <p id={`${qualityId}-note`} className="mt-1 text-sm text-ink-soft">
                                    {MODE_NOTES[mode]}
                                </p>
                            </div>
                        )}

                        {!showQuality && (
                            <p className="text-sm text-ink-soft">
                                {MODE_NOTES[mode]}
                            </p>
                        )}

                        <button className="btn-primary w-full" onClick={handleCompress} disabled={isProcessing}>
                            {isProcessing ? 'Compressing…' : 'Compress image'}
                        </button>
                    </div>
                </section>

                {activeResult && (
                    <section aria-labelledby="compress-result" className="panel animate-enter">
                        <div className="panel-head">
                            <h2 id="compress-result" className="panel-title">Result</h2>
                            <span className={`chip ${grew ? 'chip-warn' : 'chip-ok'}`}>
                                {grew
                                    ? <TrendingUp size={13} aria-hidden="true" />
                                    : <TrendingDown size={13} aria-hidden="true" />}
                                {grew ? 'Larger' : 'Smaller'}
                            </span>
                        </div>
                        <div className="space-y-3 p-4">
                            <Readout
                                cells={[
                                    { label: 'Original', value: formatBytes(imageFile.file.size) },
                                    { label: 'Compressed', value: formatBytes(activeResult.blob.size), emphasis: true },
                                ]}
                                delta={`${grew ? '+' : '−'}${Math.abs(Number(savings))}%`}
                                deltaLabel={`${Math.abs(Number(savings))} percent ${grew ? 'larger' : 'smaller'} than the original`}
                            />
                            <button className="btn w-full" onClick={handleDownload}>
                                <Download size={16} aria-hidden="true" />
                                <span className="truncate">{activeResult.fileName}</span>
                            </button>
                            <p className="text-xs text-ink-soft">
                                {grew
                                    ? 'The output is larger than the source. Try a lower quality, or keep the original.'
                                    : 'Saved to your downloads folder when you choose the file above.'}
                            </p>
                        </div>
                    </section>
                )}
            </div>

            <PreviewPanel
                showsResult={Boolean(activeResult)}
                meta={`${imageFile.width}×${imageFile.height} px`}
            >
                {isProcessing ? (
                    <BusyIndicator label="Compressing" detail={FORMAT_LABELS[mode]} />
                ) : resultUrl ? (
                    <img src={resultUrl} alt="Compressed result" className="max-h-[26rem] max-w-full object-contain" />
                ) : (
                    <img src={imageFile.objectUrl} alt="Original image preview" className="max-h-[26rem] max-w-full object-contain" />
                )}
            </PreviewPanel>
        </div>
    );
}
