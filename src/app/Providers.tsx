'use client';

import { ThemeProvider } from '../hooks/useTheme';
import { SharedImageFileProvider } from '../hooks/useSharedImageFile.tsx';
import { ToastProvider } from '../components/UI/Toast';
import { ConfirmProvider } from '../components/UI/ConfirmDialog';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ThemeProvider>
            <ToastProvider>
                <ConfirmProvider>
                    <SharedImageFileProvider>
                        {children}
                    </SharedImageFileProvider>
                </ConfirmProvider>
            </ToastProvider>
        </ThemeProvider>
    );
}
