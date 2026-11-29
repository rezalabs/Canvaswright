import typography from "@tailwindcss/typography";

/**
 * Tailwind theme for Canvaswright.
 *
 * Colour values live in src/app/globals.css as sRGB channel triples, one set
 * on :root for the light theme and one on .dark. This file exposes only the
 * semantic roles, so components never reference a raw colour.
 *
 * Roles:
 *   field          page background
 *   panel          raised working surface
 *   well           inset surface: panel headers, table heads, hover fills
 *   lit            the brightest surface, reserved for image previews and
 *                  the file drop area so images are judged on an even ground
 *   ink, ink-soft, ink-faint   text, strongest to quietest
 *   rule           decorative divider (no contrast requirement)
 *   edge           control boundary (at least 3:1 against every surface)
 *   accent         primary action fill and the produced result
 *   accent-ink     accent as text, links, and borders on any surface
 *   accent-subtle  tinted background behind accent-ink text
 *   accent-fg      text on an accent fill
 *   ok, warn, bad  status, kept apart from the accent hue
 *   bad-fg         text on a bad fill
 *   focus          focus indicator
 */

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: "class",
    content: [
        "./src/**/*.{ts,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                field: 'rgb(var(--field) / <alpha-value>)',
                panel: 'rgb(var(--panel) / <alpha-value>)',
                well: 'rgb(var(--well) / <alpha-value>)',
                lit: 'rgb(var(--lit) / <alpha-value>)',
                ink: {
                    DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
                    soft: 'rgb(var(--ink-soft) / <alpha-value>)',
                    faint: 'rgb(var(--ink-faint) / <alpha-value>)',
                },
                rule: 'rgb(var(--rule) / <alpha-value>)',
                edge: 'rgb(var(--edge) / <alpha-value>)',
                accent: {
                    DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
                    ink: 'rgb(var(--accent-ink) / <alpha-value>)',
                    subtle: 'rgb(var(--accent-subtle) / <alpha-value>)',
                    fg: 'rgb(var(--accent-fg) / <alpha-value>)',
                },
                ok: 'rgb(var(--ok) / <alpha-value>)',
                warn: 'rgb(var(--warn) / <alpha-value>)',
                bad: {
                    DEFAULT: 'rgb(var(--bad) / <alpha-value>)',
                    fg: 'rgb(var(--bad-fg) / <alpha-value>)',
                },
                focus: 'rgb(var(--focus) / <alpha-value>)',
            },
            fontFamily: {
                sans: ['var(--font-sofia)', 'system-ui', 'sans-serif'],
                display: ['var(--font-sofia-condensed)', 'var(--font-sofia)', 'system-ui', 'sans-serif'],
                mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
            },
            /**
             * A 1.2 ratio from 12px captions to 40px page titles, rounded to
             * whole pixels. Interface text sits at 14px; reading text at 16px.
             * Display sizes tighten their line height because they are set in
             * the condensed face, which looks loose at text settings.
             */
            fontSize: {
                '2xs': ['0.75rem', { lineHeight: '1.4' }],
                'xs': ['0.8125rem', { lineHeight: '1.45' }],
                'sm': ['0.875rem', { lineHeight: '1.5' }],
                'base': ['1rem', { lineHeight: '1.6' }],
                'lg': ['1.1875rem', { lineHeight: '1.35' }],
                'xl': ['1.4375rem', { lineHeight: '1.2' }],
                '2xl': ['1.75rem', { lineHeight: '1.1', letterSpacing: '-0.005em' }],
                '3xl': ['2.125rem', { lineHeight: '1.05', letterSpacing: '-0.01em' }],
                '4xl': ['2.5rem', { lineHeight: '1', letterSpacing: '-0.015em' }],
            },
            maxWidth: {
                shell: '1200px',
                measure: '68ch',
            },
            /**
             * Two radii by size: controls are tighter than the panels that
             * hold them, and image frames tighter still so a preview keeps
             * its own corners.
             */
            borderRadius: {
                frame: '4px',
                control: '6px',
                panel: '10px',
            },
            transitionTimingFunction: {
                standard: 'cubic-bezier(0.2, 0, 0, 1)',
            },
            transitionDuration: {
                quick: '120ms',
            },
        }
    },
    plugins: [
        typography,
    ]
};
