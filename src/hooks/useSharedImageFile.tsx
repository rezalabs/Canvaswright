'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import type { ImageFile } from '../types/image';
import { SharedImageFileContext } from './useSharedImageFile.ts';

export function SharedImageFileProvider({ children }: { children: ReactNode }) {
    const [imageFile, setImageFile] = useState<ImageFile | null>(null);
    return (
        <SharedImageFileContext.Provider value={{ imageFile, setImageFile }}>
            {children}
        </SharedImageFileContext.Provider>
    );
}
