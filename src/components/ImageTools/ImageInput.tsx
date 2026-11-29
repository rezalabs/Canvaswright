'use client';

import { useRef, useState, useEffect } from 'react';
import { ImageUp, RefreshCw } from 'lucide-react';
import type { ImageFile } from '../../types/image';
import { MIME_ANY_IMAGE, MIME_IMAGE_PREFIX } from '../../constants/mime';
import { formatBytes } from '../../utils/formatters';

interface ImageInputProps {
    onFileSelected: (file: File) => void;
    imageFile?: ImageFile | null;
}

export default function ImageInput({ onFileSelected, imageFile }: ImageInputProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [dropError, setDropError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
        };
    }, []);

    const handleFile = (files: FileList | null) => {
        if (!files || files.length === 0) return;
        const file = files[0];
        if (!file.type.startsWith(MIME_IMAGE_PREFIX)) {
            if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
            setDropError(`"${file.name}" is not a supported image format.`);
            errorTimerRef.current = setTimeout(() => setDropError(null), 8000);
            return;
        }
        setDropError(null);
        onFileSelected(file);
    };

    const triggerPicker = () => inputRef.current?.click();

    if (imageFile) {
        return (
            <section aria-label="Source file" className="panel flex items-center gap-4 p-3 sm:p-3.5">
                <img
                    src={imageFile.objectUrl}
                    alt=""
                    className="lit alpha-grid h-14 w-14 shrink-0 object-contain"
                    aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-semibold text-ink" title={imageFile.file.name}>
                        {imageFile.file.name}
                    </p>
                    <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm tabular-nums text-ink-soft">
                        <span>{imageFile.width}&times;{imageFile.height} px</span>
                        <span>{formatBytes(imageFile.file.size)}</span>
                        {imageFile.file.type && (
                            <span>{imageFile.file.type.replace('image/', '').toUpperCase()}</span>
                        )}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={triggerPicker}
                    className="btn btn-sm shrink-0 gap-1.5"
                >
                    <RefreshCw size={14} aria-hidden="true" />
                    Change image
                </button>
                <input
                    ref={inputRef}
                    type="file"
                    className="sr-only"
                    accept={MIME_ANY_IMAGE}
                    aria-label="Change image"
                    tabIndex={-1}
                    onChange={(e) => handleFile(e.target.files)}
                />
            </section>
        );
    }

    return (
        <div>
            <label
                htmlFor="file-input"
                data-dragging={isDragging}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFile(e.dataTransfer.files);
                }}
                className="dropzone group flex-col items-center gap-3 px-5 py-10 text-center sm:py-14"
            >
                <span
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-subtle text-accent-ink"
                    aria-hidden="true"
                >
                    <ImageUp size={22} />
                </span>
                <span className="text-lg font-semibold text-ink">
                    <span className="text-accent-ink underline decoration-1 underline-offset-4 group-hover:decoration-2">Choose a file</span>
                    {' '}or drop it here
                </span>
                <span className="text-sm text-ink-soft">
                    PNG, JPEG, WebP, SVG, or AVIF. It stays on this device.
                </span>

                <input
                    id="file-input"
                    type="file"
                    className="sr-only"
                    accept={MIME_ANY_IMAGE}
                    onChange={(e) => handleFile(e.target.files)}
                />
            </label>
            {dropError && (
                <p role="alert" className="mt-2 text-sm font-medium text-bad">
                    {dropError}
                </p>
            )}
        </div>
    );
}
