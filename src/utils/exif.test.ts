import { describe, it, expect } from 'vitest'
import { hasExifMarker } from './exif'

const encode = (text: string) => new TextEncoder().encode(text)

describe('hasExifMarker', () => {
    it('finds the marker at the start of the buffer', () => {
        expect(hasExifMarker(encode('Exif followed by data'))).toBe(true)
    })

    it('finds the marker at the very end of the buffer', () => {
        expect(hasExifMarker(encode('some bytes Exif'))).toBe(true)
    })

    it('finds a marker that occupies the final four bytes exactly', () => {
        const bytes = new Uint8Array([1, 2, 3, 4, 0x45, 0x78, 0x69, 0x66])
        expect(hasExifMarker(bytes)).toBe(true)
    })

    it('reports a buffer without the marker as clean', () => {
        expect(hasExifMarker(encode('no metadata here'))).toBe(false)
    })

    it('reports an empty buffer as clean', () => {
        expect(hasExifMarker(new Uint8Array(0))).toBe(false)
    })

    it('reports a buffer shorter than the marker as clean', () => {
        expect(hasExifMarker(encode('Exi'))).toBe(false)
    })

    it('does not match a partial marker at the end', () => {
        expect(hasExifMarker(encode('data Exi'))).toBe(false)
    })
})
