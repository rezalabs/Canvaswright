import { createContext, useContext } from 'react';
import type { ImageFile } from '../types/image';

export interface SharedImageFileContextValue {
    imageFile: ImageFile | null;
    setImageFile: (file: ImageFile | null) => void;
}

export const SharedImageFileContext = createContext<SharedImageFileContextValue>({
    imageFile: null,
    setImageFile: () => {}
});

export function useSharedImageFile() {
    return useContext(SharedImageFileContext);
}
