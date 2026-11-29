import { describe, it, expect } from 'vitest'
import { extensionForMime } from './mime'

describe('extensionForMime', () => {
    it('maps each produced image type to its extension', () => {
        expect(extensionForMime('image/jpeg', 'bin')).toBe('jpg')
        expect(extensionForMime('image/png', 'bin')).toBe('png')
        expect(extensionForMime('image/webp', 'bin')).toBe('webp')
        expect(extensionForMime('image/avif', 'bin')).toBe('avif')
        expect(extensionForMime('image/svg+xml', 'bin')).toBe('svg')
    })

    it('falls back when the blob reports a type the app does not produce', () => {
        expect(extensionForMime('image/gif', 'png')).toBe('png')
        expect(extensionForMime('', 'jpg')).toBe('jpg')
    })
})
