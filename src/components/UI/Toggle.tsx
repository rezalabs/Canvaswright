'use client';

import { useTheme } from '../../hooks/useTheme'
import { Sun, Moon } from 'lucide-react'

export default function Toggle({ label }: { label: string }) {
    const { theme, setTheme } = useTheme()
    return (
        <button
            type="button"
            className="icon-btn h-10 w-10 focus-visible:outline-offset-0"
            aria-label={label}
            title={label}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
    )
}
