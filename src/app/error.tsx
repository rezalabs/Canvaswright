'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { logger } from '../utils/logger';

interface ErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

/**
 * The route error page.
 *
 * It states what failed, offers a retry, and reassures that no file was lost,
 * because the product never sent one. The mark is drawn in the error colour
 * with a fault line through its frame, here and nowhere else.
 */
export default function Error({ error, reset }: ErrorProps) {
    useEffect(() => {
        logger.error('Unhandled route error', {
            message: error.message,
            digest: error.digest,
        });
    }, [error]);

    return (
        <div className="flex justify-center py-14">
            <div className="panel w-full max-w-md overflow-hidden">
                <div className="space-y-3 p-6">
                    <svg width="40" height="40" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                        <path d="M14 8H6.5A2.5 2.5 0 0 0 4 10.5v11A2.5 2.5 0 0 0 6.5 24H12" stroke="rgb(var(--bad))" strokeWidth="2" />
                        <path d="M19 8h6.5A2.5 2.5 0 0 1 28 10.5v11a2.5 2.5 0 0 1-2.5 2.5H17" stroke="rgb(var(--bad))" strokeWidth="2" />
                        <path d="M17 6l-3 8h4l-3 12" stroke="rgb(var(--bad))" strokeWidth="2" strokeLinejoin="round" />
                    </svg>
                    <p className="text-sm font-bold text-bad">This page did not finish loading</p>
                    <h1 className="font-display text-2xl font-bold text-ink">
                        Something failed while building the page
                    </h1>
                    <p className="text-sm text-ink-soft">
                        {error.message || 'The browser reported an unexpected error.'}
                    </p>
                    {error.digest && (
                        <p className="text-xs tabular-nums text-ink-soft">
                            Reference {error.digest}
                        </p>
                    )}
                    <p className="text-sm text-ink-soft">
                        No file was involved, so nothing was uploaded or lost. Try again, or start from the tool index.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-rule bg-well px-6 py-4">
                    <button className="btn-primary" onClick={reset}>Try again</button>
                    <Link href="/" className="btn">Back to the tools</Link>
                </div>
            </div>
        </div>
    );
}
