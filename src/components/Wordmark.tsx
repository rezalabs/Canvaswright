/**
 * The Canvaswright mark: a 3:2 frame holding a smaller image anchored to its
 * lower-left corner, an image being reshaped inside its bounds.
 *
 * Drawn on a 32-unit grid; public/icon.svg is the same drawing at 16 times the
 * scale, so the inline mark and the app icon stay identical. Colours come from
 * the theme tokens, so the mark follows the active theme.
 */
export default function Wordmark({ size = 24, className = '' }: { size?: number; className?: string }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            aria-hidden="true"
            focusable="false"
        >
            <rect x="4" y="8" width="24" height="16" rx="2.5" stroke="rgb(var(--ink))" strokeWidth="2" />
            <rect
                x="7.75"
                y="12.75"
                width="11.5"
                height="7.5"
                rx="1"
                fill="rgb(var(--accent))"
                stroke="rgb(var(--accent-ink))"
                strokeWidth="1.5"
            />
        </svg>
    );
}
