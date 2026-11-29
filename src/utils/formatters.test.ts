import { describe, it, expect } from 'vitest'
import { formatBytes } from './formatters'

describe('formatBytes', () => {
    it('should return "0 Bytes" for 0 bytes', () => {
        expect(formatBytes(0)).toBe('0 Bytes')
    })

    it('should format bytes correctly', () => {
        expect(formatBytes(1)).toBe('1 Bytes')
        expect(formatBytes(512)).toBe('512 Bytes')
        expect(formatBytes(1023)).toBe('1023 Bytes')
    })

    it('should format kilobytes correctly', () => {
        expect(formatBytes(1024)).toBe('1 KB')
        expect(formatBytes(1536)).toBe('1.5 KB')
        expect(formatBytes(1048575)).toBe('1024 KB')
    })

    it('should format megabytes correctly', () => {
        expect(formatBytes(1048576)).toBe('1 MB')
        expect(formatBytes(2097152)).toBe('2 MB')
        expect(formatBytes(5242880)).toBe('5 MB')
    })

    it('should format gigabytes correctly', () => {
        expect(formatBytes(1073741824)).toBe('1 GB')
        expect(formatBytes(2147483648)).toBe('2 GB')
    })

    it('should format terabytes correctly', () => {
        expect(formatBytes(1099511627776)).toBe('1 TB')
    })

    it('should respect custom decimal places', () => {
        expect(formatBytes(1536, 0)).toBe('2 KB')
        expect(formatBytes(1536, 1)).toBe('1.5 KB')
        expect(formatBytes(1536, 3)).toBe('1.5 KB')
    })

    it('should handle negative decimals', () => {
        expect(formatBytes(1536, -1)).toBe('2 KB')
    })

    it('should handle very large numbers', () => {
        expect(formatBytes(1234567890123)).toBe('1.12 TB')
    })
})
