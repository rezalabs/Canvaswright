import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Page not found',
    robots: 'noindex',
};

/**
 * The not-found page.
 *
 * The same frame as the error page, with the mark's frame drawn empty and
 * dashed: nothing is at this address, and nothing has failed.
 */
export default function NotFound() {
    return (
        <div className="flex justify-center py-14">
            <div className="panel w-full max-w-md overflow-hidden">
                <div className="space-y-3 p-6">
                    <svg width="40" height="40" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                        <rect x="4" y="8" width="24" height="16" rx="2.5" stroke="rgb(var(--edge))" strokeWidth="2" strokeDasharray="3 3" />
                    </svg>
                    <p className="text-sm font-bold tabular-nums text-ink-soft">Error 404</p>
                    <h1 className="font-display text-2xl font-bold text-ink">
                        No page at this address
                    </h1>
                    <p className="text-sm text-ink-soft">
                        The address does not match any of the six tools or the reference pages. It may have been
                        mistyped, or the link that brought you here may be out of date.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-rule bg-well px-6 py-4">
                    <Link href="/" className="btn-primary">Back to the tools</Link>
                    <Link href="/learn" className="btn">Open the guide</Link>
                </div>
            </div>
        </div>
    );
}
