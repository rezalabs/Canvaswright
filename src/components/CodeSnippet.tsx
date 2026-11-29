'use client';

import { Copy, Check } from 'lucide-react';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';

/**
 * A titled block of copy-ready code. Each block owns its copy state, so
 * copying one snippet confirms on that snippet only.
 */
export default function CodeSnippet({ id, title, language, code }: {
    /** Stable identifier used for the heading anchor. */
    id: string;
    title: string;
    language: string;
    code: string;
}) {
    const { isCopied, copy } = useCopyToClipboard();

    return (
        <section aria-labelledby={`snippet-${id}`} className="panel overflow-hidden">
            <div className="panel-head">
                <h3 id={`snippet-${id}`} className="panel-title">
                    {title}
                    <span className="ml-2 font-normal text-ink-soft">{language}</span>
                </h3>
                <button
                    type="button"
                    className="btn btn-sm gap-1.5"
                    onClick={() => copy(code)}
                    aria-label={`Copy ${title} snippet`}
                >
                    {isCopied
                        ? <><Check size={14} aria-hidden="true" /> Copied</>
                        : <><Copy size={14} aria-hidden="true" /> Copy</>}
                </button>
            </div>
            <pre className="overflow-x-auto bg-well p-4 font-mono text-xs leading-relaxed text-ink"><code>{code}</code></pre>
        </section>
    );
}
