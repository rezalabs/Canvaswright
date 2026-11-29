import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useCopyToClipboard } from './useCopyToClipboard'

describe('useCopyToClipboard', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should return initial state with isCopied as false', () => {
        const { result } = renderHook(() => useCopyToClipboard())
        expect(result.current.isCopied).toBe(false)
        expect(typeof result.current.copy).toBe('function')
    })

    it('should not copy empty text', () => {
        const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText')
        const { result } = renderHook(() => useCopyToClipboard())

        result.current.copy('')

        expect(writeTextSpy).not.toHaveBeenCalled()
    })

    it('should copy text to clipboard', async () => {
        const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText')
        const { result } = renderHook(() => useCopyToClipboard())

        await act(async () => {
            result.current.copy('test text')
        })

        expect(writeTextSpy).toHaveBeenCalledWith('test text')
    })

    it('should set isCopied to true after successful copy', async () => {
        vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
        const { result } = renderHook(() => useCopyToClipboard())

        result.current.copy('test')

        await waitFor(() => {
            expect(result.current.isCopied).toBe(true)
        })
    })
})
