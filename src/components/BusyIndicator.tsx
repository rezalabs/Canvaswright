'use client';

/**
 * BusyIndicator: the in-progress state for every operation.
 *
 * An indeterminate bar sweeps along a track above the operation's name. Under
 * reduced motion the sweep stops and the bar stays filled (see globals.css),
 * so the state stays visible and the label still announces it.
 */
interface BusyIndicatorProps {
    /** What the worker is doing, in the product's own words. */
    label: string;
    /** Optional second line: the file or the format being produced. */
    detail?: string;
    className?: string;
}

export default function BusyIndicator({ label, detail, className = '' }: BusyIndicatorProps) {
    return (
        <div className={`flex w-full max-w-sm flex-col gap-3 px-6 py-10 ${className}`} role="status">
            <div className="busy-track" aria-hidden="true">
                <div className="busy-bar" />
            </div>
            <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-semibold text-ink">{label}…</p>
                {detail && <p className="text-xs text-ink-soft">{detail}</p>}
            </div>
        </div>
    );
}
