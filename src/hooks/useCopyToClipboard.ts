'use client';

import { useState, useCallback } from 'react';
import { logger } from '../utils/logger';

export function useCopyToClipboard() {
    const [isCopied, setIsCopied] = useState(false);

    const copy = useCallback((text: string) => {
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000); // Reset after 2 seconds
        }).catch((err: unknown) => {
            logger.error('Failed to copy to clipboard', { cause: (err as Error).message });
        });
    }, []);

    return { isCopied, copy };
}