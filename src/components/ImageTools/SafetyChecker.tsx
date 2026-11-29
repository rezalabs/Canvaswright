'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import type { ImageFile, SafetyResult, ImageOperationResult } from '../../types/image';
import BusyIndicator from '../BusyIndicator';
import Readout from '../UI/Readout';
import PreviewPanel from './PreviewPanel';
import { ShieldAlert, ShieldCheck, FileSearch, Tags, Eraser, Download, CheckCircle2, AlertTriangle } from 'lucide-react';
import { formatBytes } from '../../utils/formatters';
import { downloadBlob } from '../../utils/download';
import { describeVerdict, type VerdictTone } from '../../utils/safety';

interface SafetyCheckerProps {
    imageFile: ImageFile | null;
    onCheck: () => void;
    onSanitize: () => void;
    isProcessing: boolean;
    safetyResult: SafetyResult | null;
    operationResult: ImageOperationResult | null;
}

const VERDICT_STYLES: Record<VerdictTone, { box: string; icon: string; title: string }> = {
    ok: { box: 'border-ok/50 bg-ok/[0.07]', icon: 'text-ok', title: 'text-ok' },
    warn: { box: 'border-warn/50 bg-warn/[0.07]', icon: 'text-warn', title: 'text-warn' },
    neutral: { box: 'border-rule bg-well', icon: 'text-ink-soft', title: 'text-ink' },
};

export default function SafetyChecker({ imageFile, onCheck, onSanitize, isProcessing, safetyResult, operationResult }: SafetyCheckerProps) {

    useEffect(() => {
        if (imageFile) onCheck();
    }, [imageFile, onCheck]);

    const handleDownload = () => {
        if (!operationResult) return;
        downloadBlob(operationResult.blob, `sanitized_${operationResult.fileName}`);
    };

    if (!imageFile) return null;

    const verdict = safetyResult ? describeVerdict(safetyResult) : null;
    const verdictStyle = verdict ? VERDICT_STYLES[verdict.tone] : null;
    const typeVerified = safetyResult !== null && safetyResult.detectedMimeType !== null;
    const typeMatches = typeVerified && safetyResult.mimeType === safetyResult.detectedMimeType;

    return (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
            <div className="space-y-4">
                {isProcessing && !operationResult && (
                    <section className="panel flex justify-center">
                        <BusyIndicator label="Analyzing structure" detail="Magic bytes, EXIF" />
                    </section>
                )}

                {!isProcessing && safetyResult && verdict && verdictStyle && (
                    <>
                        {/* Verdict: icon, words, and colour together, so the state
                            never depends on colour alone. */}
                        <section
                            aria-labelledby="safety-verdict"
                            className={`flex items-start gap-3 rounded-panel border p-4 ${verdictStyle.box}`}
                        >
                            {verdict.tone === 'ok' && <ShieldCheck size={22} className={`shrink-0 ${verdictStyle.icon}`} aria-hidden="true" />}
                            {verdict.tone === 'warn' && <ShieldAlert size={22} className={`shrink-0 ${verdictStyle.icon}`} aria-hidden="true" />}
                            {verdict.tone === 'neutral' && <FileSearch size={22} className={`shrink-0 ${verdictStyle.icon}`} aria-hidden="true" />}
                            <div className="min-w-0">
                                <h2 id="safety-verdict" className={`text-base font-bold ${verdictStyle.title}`}>
                                    {verdict.title}
                                </h2>
                                <p className="mt-0.5 text-sm text-ink-soft">
                                    {verdict.detail}
                                </p>
                            </div>
                        </section>

                        <section aria-labelledby="safety-checks" className="panel">
                            <div className="panel-head">
                                <h2 id="safety-checks" className="panel-title">Inspection</h2>
                                <span className="text-xs text-ink-soft">2 checks</span>
                            </div>
                            <dl className="divide-y divide-rule">
                                <div className="p-4">
                                    <dt className="flex items-center justify-between gap-3">
                                        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                                            <FileSearch size={16} className="text-ink-soft" aria-hidden="true" /> File type integrity
                                        </span>
                                        <span className={`chip ${!typeVerified ? 'chip-neutral' : typeMatches ? 'chip-ok' : 'chip-warn'}`}>
                                            {!typeVerified && <FileSearch size={13} aria-hidden="true" />}
                                            {typeVerified && typeMatches && <CheckCircle2 size={13} aria-hidden="true" />}
                                            {typeVerified && !typeMatches && <AlertTriangle size={13} aria-hidden="true" />}
                                            {!typeVerified ? 'Not verified' : typeMatches ? 'Match' : 'Mismatch'}
                                        </span>
                                    </dt>
                                    <dd className="mt-1.5 text-sm text-ink-soft [overflow-wrap:anywhere]">
                                        Declared {safetyResult.mimeType || 'unknown'}, detected {safetyResult.detectedMimeType || 'unknown'}
                                    </dd>
                                </div>
                                <div className="p-4">
                                    <dt className="flex items-center justify-between gap-3">
                                        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                                            <Tags size={16} className="text-ink-soft" aria-hidden="true" /> Metadata markers
                                        </span>
                                        <span className={`chip ${safetyResult.hasExifMarkers ? 'chip-warn' : 'chip-ok'}`}>
                                            {safetyResult.hasExifMarkers
                                                ? <AlertTriangle size={13} aria-hidden="true" />
                                                : <CheckCircle2 size={13} aria-hidden="true" />}
                                            {safetyResult.hasExifMarkers ? 'Found' : 'Clean'}
                                        </span>
                                    </dt>
                                    <dd className="mt-1.5 text-sm text-ink-soft">
                                        {safetyResult.hasExifMarkers
                                            ? 'EXIF markers found. This image likely contains metadata such as camera model, capture time, or GPS coordinates.'
                                            : 'No standard EXIF headers detected in the first 64 KB of the file.'}
                                    </dd>
                                </div>
                            </dl>
                        </section>

                        {!operationResult ? (
                            <section aria-labelledby="safety-sanitize" className="panel">
                                <div className="panel-head">
                                    <h2 id="safety-sanitize" className="panel-title">Sanitize</h2>
                                </div>
                                <div className="space-y-3 p-4">
                                    <p className="text-sm text-ink-soft">
                                        Re-renders the pixels into a new PNG, discarding every byte outside the pixel grid.
                                    </p>
                                    <button onClick={onSanitize} className="btn-primary w-full" disabled={isProcessing}>
                                        <Eraser size={16} aria-hidden="true" />
                                        {isProcessing ? 'Sanitizing…' : 'Sanitize (strip metadata)'}
                                    </button>
                                </div>
                            </section>
                        ) : (
                            <section aria-labelledby="safety-done" className="panel animate-enter">
                                <div className="panel-head">
                                    <h2 id="safety-done" className="panel-title">Sanitized</h2>
                                    <span className="chip chip-ok">
                                        <CheckCircle2 size={13} aria-hidden="true" /> Complete
                                    </span>
                                </div>
                                <div className="space-y-3 p-4">
                                    <Readout
                                        cells={[
                                            { label: 'Original', value: formatBytes(imageFile.file.size) },
                                            { label: 'Sanitized', value: formatBytes(operationResult.blob.size), emphasis: true },
                                        ]}
                                    />
                                    <button onClick={handleDownload} className="btn w-full">
                                        <Download size={16} aria-hidden="true" /> Download sanitized image
                                    </button>
                                </div>
                            </section>
                        )}

                        {/* The inspection report ends the panel; there is no third-party service to hand the file to. */}
                    </>
                )}
            </div>

            <PreviewPanel
                showsResult={false}
                meta={`${imageFile.width}×${imageFile.height} px`}
                footer={
                    <p className="text-xs text-ink-soft">
                        Inspection reads the file&apos;s bytes directly. What you see here is the visual data only; metadata is not rendered.{' '}
                        <Link href="/learn/#privacy" className="font-semibold text-accent-ink underline decoration-1 underline-offset-4 hover:decoration-2">How metadata works</Link>.
                    </p>
                }
            >
                <img src={imageFile.objectUrl} alt="Preview" className="max-h-[26rem] max-w-full object-contain" />
            </PreviewPanel>
        </div>
    );
}
