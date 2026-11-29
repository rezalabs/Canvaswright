'use client';

/**
 * Readout: original, result, and the change between them.
 *
 * Every tool reports the same figures in the same arrangement, because the
 * product's value is the measured before-and-after state of a file. The
 * produced figure is set in the accent ink so it is found without reading the
 * labels.
 */
interface ReadoutCell {
    label: string;
    value: string;
    /** Marks the figure the tool produced, rather than the figure it read. */
    emphasis?: boolean;
}

interface ReadoutProps {
    cells: [ReadoutCell, ReadoutCell];
    /** Signed delta, already formatted, e.g. "−64.2%". Omit when not applicable. */
    delta?: string;
    /** Accessible description of what the delta measures. */
    deltaLabel?: string;
    className?: string;
}

export default function Readout({ cells, delta, deltaLabel, className = '' }: ReadoutProps) {
    return (
        <div className={`readout ${className}`}>
            {cells.map((cell) => (
                <div key={cell.label} className="readout-cell">
                    <span className="field-label mb-0.5 block">{cell.label}</span>
                    <span className={`readout-value ${cell.emphasis ? 'readout-value-result' : ''}`}>
                        {cell.value}
                    </span>
                </div>
            ))}
            {delta && (
                <div className="readout-delta" title={deltaLabel}>
                    <span aria-hidden="true">{delta}</span>
                    <span className="sr-only">{deltaLabel ?? delta}</span>
                </div>
            )}
        </div>
    );
}
