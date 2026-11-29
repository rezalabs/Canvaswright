/// <reference lib="webworker" />
import type { ImageWorkerAction, ImageWorkerEvent, ImageOperation, CompressionResult, ImageOperationResult, SafetyResult, CropData, FaviconResult } from '../types/image';
import { FAVICON_SIZES, APPLE_TOUCH_ICON_SIZE, FORMAT_LABELS } from '../constants/image';
import { MIME_AVIF, MIME_JPEG, MIME_PNG, MIME_WEBP, MIME_SVG, MIME_ICO } from '../constants/mime';
import { extensionForMime } from '../utils/mime';
import { minifySvg } from '../utils/svg';
import { logger } from '../utils/logger';

/** The image types a convert operation can request, and the MIME type each one asks the encoder for. */
const MIME_BY_CONVERT_FORMAT = {
    jpeg: MIME_JPEG,
    png: MIME_PNG,
    webp: MIME_WEBP,
    avif: MIME_AVIF,
} as const;

type ConvertFormat = keyof typeof MIME_BY_CONVERT_FORMAT;

/**
 * Canvas encoding silently falls back to PNG for a format the browser cannot
 * encode, so a requested format is only honest once the returned blob agrees.
 */
function assertEncodedAs(blob: Blob, mimeType: string, format: ConvertFormat): void {
    if (blob.type !== mimeType) {
        throw new Error(
            `This browser cannot encode ${FORMAT_LABELS[format]} images. Choose another output format, or use a browser that includes a ${FORMAT_LABELS[format]} encoder.`
        );
    }
}

const ctx: DedicatedWorkerGlobalScope = self as any;

ctx.onmessage = async (event: MessageEvent<ImageWorkerAction>) => {
    const { type, payload } = event.data;
    const fileId = type === 'PROCESS_BATCH' ? payload.fileId : undefined;
    try {
        switch (type) {
            case 'PROCESS_SINGLE':
                await handleSingleImage(payload.file, payload.operation);
                break;
            case 'PROCESS_BATCH':
                await handleBatchImage(payload.file, payload.operation, payload.fileId);
                break;
        }
    } catch (e) {
        postError((e as Error).message, fileId);
    }
};

async function handleSingleImage(file: File, operation: ImageOperation) {
    // SVG optimization is text-based and does not require bitmap decoding.
    // Decoding an SVG through createImageBitmap fails when the file has no intrinsic dimensions.
    if (operation.type === 'svg') {
        const svgResult = await compressSvg(file);
        postMessage({ type: 'SINGLE_COMPRESSION_COMPLETE', payload: svgResult });
        return;
    }

    // The safety check inspects the original bytes and does not need a decoded bitmap.
    if (operation.type === 'safety-check') {
        const safetyResult = await checkSafety(file);
        postMessage({ type: 'SINGLE_SAFETY_COMPLETE', payload: safetyResult });
        return;
    }

    // For all other operations (rasterization), we need the bitmap.
    // SVG files are pre-rasterized to PNG on the main thread before reaching the worker,
    // so createImageBitmap here will always receive a supported raster format.
    let bmp: ImageBitmap;
    try {
        bmp = await createImageBitmap(file);
    } catch (e) {
        logger.warn('Image bitmap decode failed; rethrowing as user-friendly error', {
            fileName: file.name,
            fileType: file.type,
            cause: (e as Error).message,
        });
        throw new Error("The source image could not be decoded. The file may be corrupt or the format is unsupported by your browser.");
    }

    switch (operation.type) {
        case 'jpeg':
        case 'webp': {
            const format = operation.type;
            const result = await compressImage(bmp, file.name, format, operation.options.quality);
            postMessage({ type: 'SINGLE_COMPRESSION_COMPLETE', payload: result });
            break;
        }
        case 'png': {
            const pngResult = await optimizePng(file);
            postMessage({ type: 'SINGLE_COMPRESSION_COMPLETE', payload: pngResult });
            break;
        }
        // SVG case handled above
        case 'convert': {
            const convertResult = await convertImage(bmp, file.name, operation.format, operation.options);
            postMessage({ type: 'SINGLE_OPERATION_COMPLETE', payload: convertResult });
            break;
        }
        case 'resize-crop': {
            const resizeResult = await resizeImage(bmp, file.name, operation.width, operation.height, operation.crop);
            postMessage({ type: 'SINGLE_OPERATION_COMPLETE', payload: resizeResult });
            break;
        }
        case 'favicon': {
            const faviconResults = await generateFavicons(bmp, file.name);
            postMessage({ type: 'SINGLE_FAVICON_COMPLETE', payload: faviconResults });
            break;
        }
    }
}

async function handleBatchImage(file: File, operation: ImageOperation, fileId: string) {
    postMessage({ type: 'BATCH_PROGRESS', payload: { fileId, progress: 0 } });

    let bmp: ImageBitmap;
    try {
        bmp = await createImageBitmap(file);
    } catch (e) {
        logger.warn('Image bitmap decode failed for batch item; rethrowing', {
            fileName: file.name,
            fileType: file.type,
            cause: (e as Error).message,
        });
        throw new Error("Could not decode image for batch processing.");
    }

    postMessage({ type: 'BATCH_PROGRESS', payload: { fileId, progress: 0.3 } });

    let result: ImageOperationResult;

    if (operation.type === 'convert') {
        result = await convertImage(bmp, file.name, operation.format, operation.options);
    } else if (operation.type === 'jpeg' || operation.type === 'webp') {
        const compRes = await compressImage(bmp, file.name, operation.type, operation.options.quality);
        result = {
            blob: compRes.blob,
            fileName: compRes.fileName,
            width: bmp.width,
            height: bmp.height
        }
    } else if (operation.type === 'png') {
        const compRes = await optimizePng(file);
        result = {
            blob: compRes.blob,
            fileName: compRes.fileName,
            width: bmp.width,
            height: bmp.height
        }
    } else {
        throw new Error('Unsupported batch operation');
    }

    postMessage({ type: 'BATCH_COMPLETE', payload: { fileId, result } });
}

// Core functions

async function compressImage(bmp: ImageBitmap, originalName: string, format: ConvertFormat, quality: number): Promise<CompressionResult> {
    const canvas = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');

    const mimeType = MIME_BY_CONVERT_FORMAT[format];

    if (mimeType === MIME_JPEG) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, bmp.width, bmp.height);
    }

    ctx.drawImage(bmp, 0, 0);
    const blob = await canvas.convertToBlob({ type: mimeType, quality });
    assertEncodedAs(blob, mimeType, format);

    return {
        blob,
        quality,
        fileName: `${stripExtension(originalName)}_compressed.${extensionForMime(blob.type, format)}`
    };
}

async function optimizePng(file: File): Promise<CompressionResult> {
    const bmp = await createImageBitmap(file);
    const canvas = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');

    ctx.drawImage(bmp, 0, 0);

    const blob = await canvas.convertToBlob({ type: MIME_PNG });
    return {
        blob,
        quality: 1,
        fileName: `${stripExtension(file.name)}.${extensionForMime(blob.type, 'png')}`
    };
}

async function compressSvg(file: File): Promise<CompressionResult> {
    const source = await file.text();
    const text = minifySvg(source);

    const blob = new Blob([text], { type: MIME_SVG });

    return {
        blob,
        quality: source.length === 0 ? 1 : blob.size / source.length,
        fileName: `${stripExtension(file.name)}.min.svg`
    };
}

async function convertImage(bmp: ImageBitmap, originalName: string, format: ConvertFormat, options: { quality?: number } | undefined): Promise<ImageOperationResult> {
    const canvas = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');

    // JPEG has no alpha channel, so transparent pixels are composited onto white.
    if (format === 'jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, bmp.width, bmp.height);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bmp, 0, 0);

    const mimeType = MIME_BY_CONVERT_FORMAT[format];
    const convertOptions: ImageEncodeOptions = { type: mimeType };

    if (options && typeof options.quality === 'number') {
        convertOptions.quality = Math.max(0.1, Math.min(1.0, options.quality));
    }

    const blob = await canvas.convertToBlob(convertOptions);
    assertEncodedAs(blob, mimeType, format);

    return {
        blob,
        fileName: `${stripExtension(originalName)}.${extensionForMime(blob.type, format)}`,
        width: bmp.width,
        height: bmp.height
    };
}

async function resizeImage(bmp: ImageBitmap, originalName: string, width: number, height: number, crop?: CropData): Promise<ImageOperationResult> {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (crop) {
        ctx.drawImage(bmp, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);
    } else {
        ctx.drawImage(bmp, 0, 0, width, height);
    }

    const originalExt = getExtension(originalName);
    let mimeType: string = MIME_JPEG;

    // The output keeps the source format where the source format is lossless.
    if (originalExt === 'png') mimeType = MIME_PNG;
    if (originalExt === 'webp') mimeType = MIME_WEBP;

    const blob = await canvas.convertToBlob({ type: mimeType, quality: 0.9 });

    return {
        blob,
        fileName: `${stripExtension(originalName)}_resized.${extensionForMime(blob.type, 'jpg')}`,
        width: width,
        height: height
    };
}

/**
 * Generates an ICO file by wrapping a PNG in the ICO container format.
 * This is a binary stitching process.
 */
async function createIcoFromPngBlob(pngBlob: Blob): Promise<Blob> {
    const pngData = new Uint8Array(await pngBlob.arrayBuffer());
    const headerSize = 6;
    const dirEntrySize = 16;
    const fileSize = headerSize + dirEntrySize + pngData.length;

    const buffer = new ArrayBuffer(fileSize);
    const view = new DataView(buffer);

    // ICO Header
    view.setUint16(0, 0, true); // Reserved
    view.setUint16(2, 1, true); // Type (1=ICO)
    view.setUint16(4, 1, true); // Count (1 image)

    // Directory Entry
    view.setUint8(6, 32); // Width (32px)
    view.setUint8(7, 32); // Height (32px)
    view.setUint8(8, 0);  // Colors (0 = >=8bpp)
    view.setUint8(9, 0);  // Reserved
    view.setUint16(10, 1, true); // Planes
    view.setUint16(12, 32, true); // BPP
    view.setUint32(14, pngData.length, true); // Size of PNG data
    view.setUint32(18, headerSize + dirEntrySize, true); // Offset

    // Write PNG data
    const bytes = new Uint8Array(buffer);
    bytes.set(pngData, headerSize + dirEntrySize);

    return new Blob([buffer], { type: MIME_ICO });
}

async function generateFavicons(bmp: ImageBitmap, _originalName: string): Promise<FaviconResult[]> {
    const results: FaviconResult[] = [];

    // Generate standard PNGs
    for (const size of FAVICON_SIZES) {
        const canvas = new OffscreenCanvas(size, size);
        const ctx = canvas.getContext('2d');
        if(!ctx) continue;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bmp, 0, 0, size, size);

        const blob = await canvas.convertToBlob({ type: 'image/png' });
        let name = `favicon-${size}x${size}.png`;
        if (size === APPLE_TOUCH_ICON_SIZE) name = `apple-touch-icon.png`;

        results.push({
            size,
            blob,
            fileName: name
        });

        // Special handling for .ico: Generate it from the 32x32 version
        if (size === 32) {
            try {
                const icoBlob = await createIcoFromPngBlob(blob);
                results.push({
                    size: 32,
                    blob: icoBlob,
                    fileName: 'favicon.ico'
                });
            } catch (e) {
                logger.error('Failed to generate favicon.ico from 32px PNG', {
                    cause: (e as Error).message,
                });
            }
        }
    }
    return results;
}

/** Compares an ASCII marker against the file's leading bytes at an offset. */
function matchesAscii(bytes: Uint8Array, offset: number, marker: string): boolean {
    for (let i = 0; i < marker.length; i += 1) {
        if (bytes[offset + i] !== marker.charCodeAt(i)) return false;
    }
    return true;
}

async function checkSafety(file: File): Promise<SafetyResult> {
    // 1. Magic Bytes Check
    const buffer = await file.slice(0, 16).arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let detectedMimeType: string | null = null;

    if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) detectedMimeType = MIME_JPEG;
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) detectedMimeType = MIME_PNG;
    // RIFF is a container shared with audio and video, so the WEBP code at
    // offset 8 is what makes the file an image.
    if (matchesAscii(bytes, 0, 'RIFF') && matchesAscii(bytes, 8, 'WEBP')) detectedMimeType = MIME_WEBP;
    // ISO base media file: the brand at offset 8 names the image format.
    if (matchesAscii(bytes, 4, 'ftyp') && matchesAscii(bytes, 8, 'avif')) detectedMimeType = MIME_AVIF;
    if (matchesAscii(bytes, 0, '<?xm')) detectedMimeType = MIME_SVG;

    // 2. Basic Exif Check (Search for "Exif" string in first 64KB)
    const exifBuffer = await file.slice(0, 64 * 1024).arrayBuffer();
    const exifView = new Uint8Array(exifBuffer);
    let hasExifMarkers = false;
    // "Exif" in ASCII is 0x45 0x78 0x69 0x66
    for (let i = 0; i < exifView.length - 4; i++) {
        if (exifView[i] === 0x45 && exifView[i+1] === 0x78 && exifView[i+2] === 0x69 && exifView[i+3] === 0x66) {
            hasExifMarkers = true;
            break;
        }
    }

    return {
        mimeType: file.type,
        detectedMimeType,
        hasExifMarkers
    };
}

// Utility functions
function postMessage(message: ImageWorkerEvent) {
    ctx.postMessage(message);
}

function postError(message: string, fileId?: string) {
    ctx.postMessage({ type: 'ERROR', payload: { message, fileId } });
}

function stripExtension(name: string): string {
    const lastDot = name.lastIndexOf('.');
    return lastDot > 0 ? name.substring(0, lastDot) : name;
}

function getExtension(name: string): string {
    const lastDot = name.lastIndexOf('.');
    return lastDot > 0 ? name.substring(lastDot + 1).toLowerCase() : '';
}