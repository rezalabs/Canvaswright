'use client';

import { useMemo, useEffect } from 'react';
import type { ImageFile, FaviconResult } from '../../types/image';
import BusyIndicator from '../BusyIndicator';
import PreviewPanel from './PreviewPanel';
import { Download } from 'lucide-react';

interface FaviconGeneratorProps {
    imageFile: ImageFile | null;
    onGenerate: () => void;
    isProcessing: boolean;
    results: FaviconResult[] | null;
}

const TARGETS: { size: string; purpose: string; file: string }[] = [
    { size: '32×32', purpose: 'Legacy .ico, Windows taskbar', file: 'favicon.ico' },
    { size: '16×16', purpose: 'Browser tab', file: 'favicon-16x16.png' },
    { size: '32×32', purpose: 'High-density tab, shortcut', file: 'favicon-32x32.png' },
    { size: '180×180', purpose: 'iOS home screen', file: 'apple-touch-icon.png' },
    { size: '192×192', purpose: 'Android PWA install', file: 'icon-192x192.png' },
    { size: '512×512', purpose: 'PWA splash, high-DPR', file: 'icon-512x512.png' },
];

export default function FaviconGenerator({ imageFile, onGenerate, isProcessing, results }: FaviconGeneratorProps) {
    const iconUrls = useMemo(
        () => results?.map(r => ({ ...r, url: URL.createObjectURL(r.blob) })) ?? null,
        [results]
    );
    useEffect(() => () => { iconUrls?.forEach(r => URL.revokeObjectURL(r.url)); }, [iconUrls]);

    const downloadAll = () => {
        if (!iconUrls) return;
        let delay = 0;
        iconUrls.forEach(r => {
            setTimeout(() => {
                const a = document.createElement('a');
                a.href = r.url;
                a.download = r.fileName;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }, delay);
            delay += 200;
        });
    };

    if (!imageFile) return null;

    return (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
            <div className="space-y-4">
                <section aria-labelledby="favicon-set" className="panel">
                    <div className="panel-head">
                        <h2 id="favicon-set" className="panel-title">Icon set</h2>
                        <span className="text-xs text-ink-soft">6 files</span>
                    </div>

                    <div className="space-y-4 p-4">
                        <p className="text-sm text-ink-soft">
                            Square source images work best. Your image is scaled to each size and exported, plus a
                            legacy <code className="code-inline">.ico</code> container built from the 32 px PNG.
                        </p>

                        <table className="w-full text-sm">
                            <caption className="sr-only">Files in the icon set</caption>
                            <thead>
                                <tr className="border-b border-rule">
                                    <th scope="col" className="field-label py-1.5 pr-3 text-left">Size</th>
                                    <th scope="col" className="field-label py-1.5 pr-3 text-left">Used for</th>
                                    <th scope="col" className="field-label hidden py-1.5 text-right sm:table-cell">File</th>
                                </tr>
                            </thead>
                            <tbody>
                                {TARGETS.map((target) => (
                                    <tr key={target.file} className="border-b border-rule last:border-0">
                                        <td className="whitespace-nowrap py-1.5 pr-3 tabular-nums text-ink">{target.size}</td>
                                        <td className="py-1.5 pr-3 text-ink-soft">{target.purpose}</td>
                                        <td className="hidden py-1.5 text-right text-xs text-ink-faint sm:table-cell">{target.file}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <button className="btn-primary w-full" onClick={onGenerate} disabled={isProcessing}>
                            {isProcessing ? 'Generating…' : 'Generate favicons'}
                        </button>
                    </div>
                </section>

                {iconUrls && (
                    <section aria-labelledby="favicon-result" className="panel animate-enter">
                        <div className="panel-head">
                            <h2 id="favicon-result" className="panel-title">Result</h2>
                            <span className="chip chip-accent tabular-nums">
                                {iconUrls.length} files ready
                            </span>
                        </div>
                        <div className="space-y-2 p-4">
                            <button className="btn w-full" onClick={downloadAll}>
                                <Download size={16} aria-hidden="true" /> Download all
                            </button>
                            <p className="text-xs text-ink-soft">
                                Browsers may ask permission before saving several files in a row.
                            </p>
                        </div>
                    </section>
                )}
            </div>

            <PreviewPanel
                showsResult={Boolean(iconUrls)}
                meta={`${imageFile.width}×${imageFile.height} px`}
            >
                {isProcessing && <BusyIndicator label="Generating" detail="6 targets" />}

                {!isProcessing && !iconUrls && (
                    <img src={imageFile.objectUrl} alt="Original image preview" className="max-h-[26rem] max-w-full object-contain" />
                )}

                {iconUrls && (
                    <ul className="grid w-full grid-cols-2 gap-px self-stretch bg-rule sm:grid-cols-3">
                        {iconUrls.map((icon) => (
                            <li key={icon.fileName} className="flex flex-col items-center gap-2 bg-panel p-3">
                                <div className="lit alpha-grid flex h-16 w-16 items-center justify-center">
                                    <img
                                        src={icon.url}
                                        alt={icon.fileName}
                                        className="object-contain"
                                        style={{ width: Math.min(icon.size, 56), height: Math.min(icon.size, 56) }}
                                    />
                                </div>
                                <p className="w-full truncate text-center text-xs tabular-nums text-ink-soft" title={icon.fileName}>
                                    {icon.fileName}
                                </p>
                                <a
                                    href={icon.url}
                                    download={icon.fileName}
                                    className="btn-quiet btn-sm gap-1"
                                >
                                    <Download size={13} aria-hidden="true" /> Save
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
            </PreviewPanel>
        </div>
    );
}
