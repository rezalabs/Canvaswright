'use client';

import { createContext, useContext, useCallback, useState, useEffect, useRef, type ReactNode } from 'react';
import { X, AlertCircle } from 'lucide-react';

const AUTO_DISMISS_MS = 6000;
const MAX_TOASTS = 5;

interface Toast {
    id: number;
    message: string;
}

interface ToastContextValue {
    toast: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within a ToastProvider');
    return ctx;
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
    const [exiting, setExiting] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        timerRef.current = setTimeout(() => {
            setExiting(true);
        }, AUTO_DISMISS_MS);
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    useEffect(() => {
        if (exiting) {
            const t = setTimeout(() => onDismiss(toast.id), 160);
            return () => clearTimeout(t);
        }
    }, [exiting, onDismiss, toast.id]);

    const handleDismiss = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        setExiting(true);
    };

    return (
        <div
            role="alert"
            className={`flex w-[min(88vw,22rem)] items-start gap-3 rounded-panel border border-l-4 border-rule border-l-bad bg-panel p-3 shadow-[0_12px_32px_rgb(var(--shade)/0.24)] ${
                exiting ? 'opacity-0' : 'animate-enter opacity-100'
            }`}
            style={{ transition: 'opacity 160ms cubic-bezier(0.2, 0, 0, 1)' }}
        >
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-bad" aria-hidden="true" />
            <p className="min-w-0 flex-1 break-words text-sm text-ink">{toast.message}</p>
            <button
                type="button"
                onClick={handleDismiss}
                className="icon-btn -mr-1 -mt-1 h-7 w-7 shrink-0 focus-visible:outline-offset-0"
                aria-label="Dismiss notification"
            >
                <X size={15} />
            </button>
        </div>
    );
}

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const idRef = useRef(0);

    const dismiss = useCallback((id: number) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const toast = useCallback((message: string) => {
        idRef.current += 1;
        setToasts(prev => [...prev.slice(-(MAX_TOASTS - 1)), { id: idRef.current, message }]);
    }, []);

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            {/* The container is a landmark so notifications are reachable by
                region navigation. Each item carries role="alert". */}
            <section
                className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-end gap-2 p-4"
                aria-label="Notifications"
            >
                {toasts.map(t => (
                    <div key={t.id} className="pointer-events-auto">
                        <ToastItem toast={t} onDismiss={dismiss} />
                    </div>
                ))}
            </section>
        </ToastContext.Provider>
    );
}
