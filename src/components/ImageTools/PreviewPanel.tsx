import type { ReactNode } from 'react';

/**
 * PreviewPanel: the image preview shared by the single-image tools.
 *
 * The heading names which file is on show, the source or the produced output,
 * and the output is marked with the accent so the change of state is visible
 * before the heading is read. The image sits on the lit surface with the
 * transparency checkerboard, so transparent areas are distinguishable.
 */
interface PreviewPanelProps {
    /** True once the panel shows the produced file instead of the source. */
    showsResult: boolean;
    /** Short measurement shown opposite the heading, such as the dimensions. */
    meta?: string;
    /** Supporting note set under the preview. */
    footer?: ReactNode;
    children: ReactNode;
}

export default function PreviewPanel({ showsResult, meta, footer, children }: PreviewPanelProps) {
    return (
        <section aria-label="Preview" className="panel">
            <div className="panel-head">
                <span className="flex items-center gap-2">
                    <span
                        className={`h-2.5 w-2.5 rounded-full ${showsResult ? 'bg-accent ring-1 ring-accent-ink' : 'bg-edge'}`}
                        aria-hidden="true"
                    />
                    <span className="panel-title">{showsResult ? 'Output' : 'Source'}</span>
                </span>
                {meta && <span className="text-xs tabular-nums text-ink-soft">{meta}</span>}
            </div>
            <div className="p-3">
                <div className="lit alpha-grid flex min-h-[18rem] items-center justify-center overflow-hidden">
                    {children}
                </div>
            </div>
            {footer && <div className="panel-foot">{footer}</div>}
        </section>
    );
}
