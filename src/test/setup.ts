import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Cleanup after each test
afterEach(() => {
    cleanup()
})

// The vitest jsdom environment does not expose a working localStorage on the
// Node globalThis; provide an in-memory Storage so theme code under test works.
// vi.stubGlobal installs it without reading Node's lazy accessor, which would
// otherwise emit an ExperimentalWarning on every run.
{
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
        get length() { return store.size },
        clear: () => store.clear(),
        getItem: (key: string) => store.get(key) ?? null,
        key: (index: number) => Array.from(store.keys())[index] ?? null,
        removeItem: (key: string) => { store.delete(key) },
        setItem: (key: string, value: string) => { store.set(key, String(value)) },
    } satisfies Storage)
}

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
    }))
})

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn()
})) as any

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn()
})) as any

// Mock Clipboard API
const mockClipboard = {
    writeText: vi.fn(() => Promise.resolve())
}

Object.defineProperty(navigator, 'clipboard', {
    writable: true,
    value: mockClipboard
})
