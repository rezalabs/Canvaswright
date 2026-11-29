'use client';

import { createContext, useContext, useCallback, useState, useRef, useEffect, type ReactNode } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmOptions {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
}

interface ConfirmContextValue {
    confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

export function useConfirm(): ConfirmContextValue {
    const ctx = useContext(ConfirmContext);
    if (!ctx) throw new Error('useConfirm must be used within a ConfirmProvider');
    return ctx;
}

interface DialogState extends ConfirmOptions {
    resolve: (value: boolean) => void;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
    const [dialog, setDialog] = useState<DialogState | null>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const lastFocusedElement = useRef<HTMLElement | null>(null);

    const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
        return new Promise<boolean>(resolve => {
            lastFocusedElement.current = document.activeElement as HTMLElement;
            setDialog({ ...options, resolve });
        });
    }, []);

    const handleResult = useCallback((result: boolean) => {
        dialog?.resolve(result);
        setDialog(null);
        lastFocusedElement.current?.focus();
    }, [dialog]);

    useEffect(() => {
        if (!dialog) return;
        dialogRef.current?.focus();

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                handleResult(false);
                return;
            }
            if (e.key === 'Tab') {
                const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
                    'button, [tabindex]:not([tabindex="-1"])'
                );
                if (!focusable || focusable.length === 0) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (e.shiftKey) {
                    if (document.activeElement === first) { last.focus(); e.preventDefault(); }
                } else {
                    if (document.activeElement === last) { first.focus(); e.preventDefault(); }
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [dialog, handleResult]);

    return (
        <ConfirmContext.Provider value={{ confirm }}>
            {children}
            {dialog && (
                <div
                    className="fixed inset-0 z-[90] grid place-items-center bg-[rgb(var(--shade)/0.55)] p-4 backdrop-blur-[2px] animate-enter"
                    onMouseDown={() => handleResult(false)}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="confirm-title"
                    aria-describedby="confirm-message"
                >
                    <div
                        ref={dialogRef}
                        className="w-[min(92vw,26rem)] rounded-panel border border-rule bg-panel shadow-[0_16px_40px_rgb(var(--shade)/0.28)] animate-enter"
                        onMouseDown={e => e.stopPropagation()}
                        tabIndex={-1}
                    >
                        <div className="flex items-start justify-between gap-3 px-5 pb-1 pt-4">
                            <div className="flex items-center gap-2.5">
                                <AlertTriangle
                                    size={18}
                                    className={dialog.destructive ? 'shrink-0 text-bad' : 'shrink-0 text-accent-ink'}
                                    aria-hidden="true"
                                />
                                <h2 id="confirm-title" className="font-display text-xl font-bold text-ink">
                                    {dialog.title}
                                </h2>
                            </div>
                            <button
                                type="button"
                                className="icon-btn -mr-2 -mt-1 h-8 w-8 shrink-0 focus-visible:outline-offset-0"
                                onClick={() => handleResult(false)}
                                aria-label="Close"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <p id="confirm-message" className="px-5 pb-5 pt-1 text-sm text-ink-soft">
                            {dialog.message}
                        </p>

                        <div className="flex justify-end gap-2 rounded-b-panel border-t border-rule bg-well px-5 py-3">
                            <button className="btn" onClick={() => handleResult(false)}>
                                {dialog.cancelLabel ?? 'Cancel'}
                            </button>
                            <button
                                className={dialog.destructive ? 'btn-danger' : 'btn-primary'}
                                onClick={() => handleResult(true)}
                            >
                                {dialog.confirmLabel ?? 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
}
