import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Toggle from './Toggle'
import { ThemeProvider } from '../../hooks/useTheme'

// Wrapper to provide theme context
const ThemeWrapper = ({ children }: { children: React.ReactNode }) => (
    <ThemeProvider>{children}</ThemeProvider>
)

describe('Toggle Component', () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it('should render toggle button', () => {
        render(<Toggle label="Toggle theme" />, { wrapper: ThemeWrapper })
        const button = screen.getByRole('button', { name: /toggle theme/i })
        expect(button).toBeTruthy()
    })

    it('should display a single icon inside the button', () => {
        render(<Toggle label="Toggle theme" />, { wrapper: ThemeWrapper })
        const button = screen.getByRole('button')
        // Component renders Lucide SVG icons, not emoji
        const svg = button.querySelector('svg')
        expect(svg).not.toBeNull()
        expect(button.querySelectorAll('svg')).toHaveLength(1)
    })

    it('should toggle theme when clicked', () => {
        render(<Toggle label="Toggle theme" />, { wrapper: ThemeWrapper })
        const button = screen.getByRole('button')

        const initialHtml = button.innerHTML
        fireEvent.click(button)
        // Sun and Moon icons have different SVG paths, so innerHTML changes
        expect(button.innerHTML).not.toBe(initialHtml)
    })

    it('should switch the icon back when clicked twice', () => {
        render(<Toggle label="Toggle theme" />, { wrapper: ThemeWrapper })
        const button = screen.getByRole('button')

        const initialHtml = button.innerHTML
        fireEvent.click(button)
        fireEvent.click(button)
        expect(button.innerHTML).toBe(initialHtml)
    })

    it('should set the dark class on the document element', () => {
        render(<Toggle label="Toggle theme" />, { wrapper: ThemeWrapper })
        const button = screen.getByRole('button')

        fireEvent.click(button)
        expect(document.documentElement.classList.contains('dark')).toBe(true)
        fireEvent.click(button)
        expect(document.documentElement.classList.contains('dark')).toBe(false)
    })

    it('should have correct aria-label', () => {
        render(<Toggle label="Toggle dark mode" />, { wrapper: ThemeWrapper })
        const button = screen.getByRole('button', { name: /toggle dark mode/i })
        expect(button).toBeTruthy()
    })

    it('should keep a square 40px target', () => {
        // WCAG 2.5.8 requires at least 24 by 24 CSS pixels for a pointer target;
        // the header control is deliberately larger than the minimum.
        render(<Toggle label="Toggle" />, { wrapper: ThemeWrapper })
        const button = screen.getByRole('button')
        expect(button.className).toContain('h-10')
        expect(button.className).toContain('w-10')
    })

    it('should expose a visible focus indicator', () => {
        render(<Toggle label="Toggle" />, { wrapper: ThemeWrapper })
        const button = screen.getByRole('button')
        expect(button.className).toContain('focus-visible:outline-offset-0')
    })

    it('should keep the label constant so only the state changes', () => {
        render(<Toggle label="Toggle theme" />, { wrapper: ThemeWrapper })
        const button = screen.getByRole('button', { name: 'Toggle theme' })

        fireEvent.click(button)
        expect(button).toHaveAttribute('aria-label', 'Toggle theme')
    })
})
