import { describe, it, expect } from 'vitest'
import { describeVerdict } from './safety'

describe('describeVerdict', () => {
    it('reports a clean file as clean', () => {
        const verdict = describeVerdict({
            mimeType: 'image/jpeg',
            detectedMimeType: 'image/jpeg',
            hasExifMarkers: false,
        })
        expect(verdict.tone).toBe('ok')
        expect(verdict.title).toBe('No structural issues found')
    })

    it('reports metadata as found instead of calling the file clean', () => {
        const verdict = describeVerdict({
            mimeType: 'image/jpeg',
            detectedMimeType: 'image/jpeg',
            hasExifMarkers: true,
        })
        expect(verdict.tone).toBe('warn')
        expect(verdict.title).toBe('Metadata found')
        expect(verdict.detail).toContain('EXIF')
    })

    it('reports a signature mismatch with both types named', () => {
        const verdict = describeVerdict({
            mimeType: 'image/png',
            detectedMimeType: 'image/jpeg',
            hasExifMarkers: false,
        })
        expect(verdict.tone).toBe('warn')
        expect(verdict.title).toBe('Review before sharing')
        expect(verdict.detail).toContain('image/jpeg')
        expect(verdict.detail).toContain('image/png')
    })

    it('reports an unrecognised signature as unverified, never as a match', () => {
        const verdict = describeVerdict({
            mimeType: 'image/gif',
            detectedMimeType: null,
            hasExifMarkers: false,
        })
        expect(verdict.tone).toBe('neutral')
        expect(verdict.title).toBe('File type not verified')
        expect(verdict.detail).not.toContain('matches the file signature')
    })

    it('names an empty declared type as unknown', () => {
        const verdict = describeVerdict({
            mimeType: '',
            detectedMimeType: null,
            hasExifMarkers: false,
        })
        expect(verdict.detail).toContain('an unknown type')
    })
})
