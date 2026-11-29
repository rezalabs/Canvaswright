'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import Compressor from './Compressor';
import Converter from './Converter';
import ResizerCropper from './ResizerCropper';
import SafetyChecker from './SafetyChecker';
import FaviconGenerator from './FaviconGenerator';
import ImageInput from './ImageInput';
import { useImageProcessor } from '../../hooks/useImageProcessor';
import { useToast } from '../UI/Toast';
import type { ImageOperation } from '../../types/image';

type Tab = 'compress' | 'convert' | 'resize-crop' | 'safety' | 'favicon';

const TAB_LABELS: Record<Tab, string> = {
    'compress': 'Compress',
    'convert': 'Convert',
    'resize-crop': 'Resize & Crop',
    'safety': 'Safety Check',
    'favicon': 'Favicon',
};

const TOOL_EXPLANATIONS: Record<Tab, { summary: string; steps: string[]; tip: string }> = {
    compress: {
        summary: 'Decoded in a worker, re-encoded by the browser, returned to this tab.',
        steps: [
            'Your image is decoded into a raw pixel buffer inside a Web Worker using the Canvas API, keeping the main thread responsive.',
            'The buffer is re-encoded via OffscreenCanvas.convertToBlob() using the format and quality level you select.',
            'For PNG, the decoded pixels are re-encoded as a lossless PNG, discarding the original file structure and metadata.',
            'For SVG, the XML source is parsed and redundant attributes, comments, and whitespace are stripped without touching any path data.',
            'The compressed blob is transferred back to the main thread. Your original file is never modified or uploaded.',
        ],
        tip: 'WebP re-encodes the same pixel data using a more efficient codec than JPEG, giving smaller files at the same perceived quality.',
    },
    convert: {
        summary: 'One decode, one re-encode, no third-party codec.',
        steps: [
            'Your file is decoded into an ImageBitmap via createImageBitmap(), which handles any format the browser natively supports.',
            'The bitmap is drawn onto an OffscreenCanvas sized exactly to the original dimensions using drawImage().',
            'OffscreenCanvas.convertToBlob() re-encodes the pixel data in the target format using the browser engine\'s built-in codec.',
            'AVIF and WebP use codecs native to the browser. No third-party library or server-side processing is involved.',
            'The output blob is transferred to the main thread and rendered into the preview via a temporary object URL.',
        ],
        tip: 'AVIF achieves the highest compression ratios because its codec was designed specifically to outperform both JPEG and WebP.',
    },
    'resize-crop': {
        summary: 'The selection is mapped back to source pixels before the redraw.',
        steps: [
            'Your image is decoded into an ImageBitmap using the browser\'s native decoder inside a Web Worker.',
            'For resize: the bitmap is drawn onto a new OffscreenCanvas at the target dimensions. drawImage() handles the bicubic-like scaling.',
            'For crop: your drag selection is recorded in display pixels, then scaled back to original image coordinates using the display-to-source ratio.',
            'The scaled source rectangle is passed as the source region in drawImage(), extracting exactly the cropped area into a new canvas.',
            'The canvas is exported in the source format (PNG and WebP stay as they are; other formats become JPEG) and returned to the main thread for preview and download.',
        ],
        tip: 'The crop coordinates are converted from screen pixels to source image pixels before processing, so the output is always at full resolution.',
    },
    safety: {
        summary: 'Magic bytes, EXIF markers, then a clean canvas re-render.',
        steps: [
            'The file is read as an ArrayBuffer. Its leading bytes are inspected against known magic byte signatures to verify the true MIME type.',
            'The first 64 KB of the file are scanned for EXIF marker signatures to detect the presence of metadata.',
            'Sanitization re-renders the image through a clean canvas pipeline. Only the visual pixel data is written to the output blob.',
        ],
        tip: 'Re-rendering through a canvas is the only reliable sanitization method. It discards all bytes outside the raw pixel grid, including EXIF, XMP, and ICC profiles.',
    },
    favicon: {
        summary: 'Five PNG sizes plus a hand-built ICO container.',
        steps: [
            'Your image is decoded into an ImageBitmap using createImageBitmap() inside a Web Worker.',
            'For each target size, a separate OffscreenCanvas is created and the bitmap is drawn scaled down via drawImage().',
            'Each canvas is exported as a full-quality PNG blob via convertToBlob().',
            'The favicon.ico file is assembled by encoding the 32x32 PNG data into the ICO binary format: an ICO header, a directory entry, and the raw PNG payload.',
            'All blobs are transferred to the main thread and exposed for individual or bulk download.',
        ],
        tip: 'The ICO file is built from scratch in the browser without any native ICO encoder. It wraps the PNG data directly, which modern browsers accept.',
    },
};

export default function ImageTools({ initialTab = 'compress' }: { initialTab?: Tab }) {
    const [activeTab, setActiveTab] = useState<Tab>(initialTab);

    const { toast } = useToast();

    const {
        imageFile,
        addFile,
        processImage,
        isProcessing,
        compressionResults,
        operationResult,
        safetyResult,
        faviconResults,
        clearResults,
        errorMessage,
        clearError,
    } = useImageProcessor();

    useEffect(() => {
        if (errorMessage) {
            toast(errorMessage);
            clearError();
        }
    }, [errorMessage, toast, clearError]);

    useEffect(() => {
        setActiveTab(initialTab);
        clearResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialTab]);

    const handleFileSelected = (file: File) => {
        addFile(file);
    };

    const handleImageOperation = useCallback((op: ImageOperation) => {
        if (imageFile) {
            processImage(imageFile.file, op);
        }
    }, [imageFile, processImage]);

    const handleSafetyCheck = useCallback(() => {
        handleImageOperation({ type: 'safety-check' });
    }, [handleImageOperation]);

    const handleSanitize = () => {
        if (!imageFile) return;
        handleImageOperation({
            type: 'convert',
            format: 'png',
            options: { quality: 1 }
        });
    };

    const explanation = TOOL_EXPLANATIONS[activeTab];

    return (
        <div className="pb-6">
            {/* Tool heading: the name, and one line on what the operation does. */}
            <div className="flex flex-col gap-1 pb-5 pt-7 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
                <h1 className="font-display text-3xl font-bold text-ink">
                    {TAB_LABELS[activeTab]}
                </h1>
                <p className="max-w-sm text-pretty text-sm text-ink-soft">
                    {explanation.summary}
                </p>
            </div>

            <div className="space-y-4">
                <ImageInput onFileSelected={handleFileSelected} imageFile={imageFile} />

                {/* Panels return null until a source file exists. */}
                {activeTab === 'compress' && (
                    <Compressor
                        imageFile={imageFile}
                        compressionResults={compressionResults}
                        onCompress={(type, options) => handleImageOperation({type, options: options || {}})}
                        isProcessing={isProcessing}
                    />
                )}
                {activeTab === 'convert' && (
                    <Converter
                        imageFile={imageFile}
                        onConvert={(options) => handleImageOperation({type: 'convert', ...options})}
                        isProcessing={isProcessing}
                        operationResult={operationResult}
                    />
                )}
                {activeTab === 'resize-crop' && (
                    <ResizerCropper
                        imageFile={imageFile}
                        onProcess={(options) => handleImageOperation({type: 'resize-crop', ...options})}
                        isProcessing={isProcessing}
                        operationResult={operationResult}
                    />
                )}
                {activeTab === 'safety' && (
                    <SafetyChecker
                        imageFile={imageFile}
                        onCheck={handleSafetyCheck}
                        onSanitize={handleSanitize}
                        isProcessing={isProcessing}
                        safetyResult={safetyResult}
                        operationResult={operationResult}
                    />
                )}
                {activeTab === 'favicon' && (
                    <FaviconGenerator
                        imageFile={imageFile}
                        onGenerate={() => handleImageOperation({type: 'favicon'})}
                        isProcessing={isProcessing}
                        results={faviconResults}
                    />
                )}

                {/* How the operation works, step by step. Open until a file is chosen. */}
                <details className="panel group" open={!imageFile}>
                    <summary className="panel-head cursor-pointer select-none list-none rounded-panel border-b-0 group-open:rounded-b-none group-open:border-b [&::-webkit-details-marker]:hidden">
                        <span className="panel-title">How it works</span>
                        <span className="flex items-center gap-1.5 text-xs text-ink-faint">
                            {explanation.steps.length} steps
                            <ChevronDown
                                size={16}
                                className="transition-transform duration-quick ease-standard group-open:rotate-180"
                                aria-hidden="true"
                            />
                        </span>
                    </summary>
                    <div className="grid gap-6 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
                        <ol className="list-decimal space-y-2 pl-5 text-sm text-ink-soft marker:text-ink-faint">
                            {explanation.steps.map((step, i) => (
                                <li key={i} className="pl-1">{step}</li>
                            ))}
                        </ol>
                        <div className="self-start rounded-control bg-well p-3.5">
                            <p className="panel-title mb-1">Note</p>
                            <p className="text-sm text-ink-soft">{explanation.tip}</p>
                        </div>
                    </div>
                </details>
            </div>
        </div>
    );
}
