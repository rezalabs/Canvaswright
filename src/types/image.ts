export interface ImageFile {
    file: File;
    objectUrl: string;
    width: number;
    height: number;
}

// Options for different operations
type JpegOptions = { quality: number };
type PngOptions = Record<string, never>;
type WebpOptions = { quality: number };
type AvifOptions = { quality: number };
type SvgOptions = Record<string, never>;

export type CropData = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type ConvertOptions = {
    format: 'jpeg' | 'png' | 'webp' | 'avif';
    options?: JpegOptions | WebpOptions | AvifOptions;
};

export type ResizeCropOptions = {
    width: number;
    height: number;
    crop?: CropData;
};

// Operation definitions for the worker
export type ImageOperation =
    | { type: 'jpeg'; options: JpegOptions }
    | { type: 'webp'; options: WebpOptions }
    | { type: 'png'; options: PngOptions }
    | { type: 'svg'; options: SvgOptions }
    | { type: 'convert' } & ConvertOptions
    | { type: 'resize-crop' } & ResizeCropOptions
    | { type: 'safety-check' }
    | { type: 'favicon' };

// Results from operations
export interface CompressionResult {
    blob: Blob;
    quality: number; // 0-1 for lossy, or color count for PNG
    fileName: string;
}

export interface ImageOperationResult {
    blob: Blob;
    fileName: string;
    width: number;
    height: number;
}

export interface SafetyResult {
    mimeType: string;
    detectedMimeType: string | null;
    hasExifMarkers: boolean;
}

export interface FaviconResult {
    size: number;
    blob: Blob;
    fileName: string;
}

export interface ImageFileStatus {
    id: string;
    file: File;
    progress: number;
    status: 'pending' | 'processing' | 'done' | 'error';
    result?: ImageOperationResult;
    error?: string;
}

// Worker message types
export type ImageWorkerAction =
    | { type: 'PROCESS_SINGLE', payload: { file: File, operation: ImageOperation } }
    | { type: 'PROCESS_BATCH', payload: { file: File, operation: ImageOperation, fileId: string } };

export type ImageWorkerEvent =
    | { type: 'SINGLE_COMPRESSION_COMPLETE', payload: CompressionResult }
    | { type: 'SINGLE_OPERATION_COMPLETE', payload: ImageOperationResult }
    | { type: 'SINGLE_SAFETY_COMPLETE', payload: SafetyResult }
    | { type: 'SINGLE_FAVICON_COMPLETE', payload: FaviconResult[] }
    | { type: 'BATCH_PROGRESS', payload: { fileId: string; progress: number } }
    | { type: 'BATCH_COMPLETE', payload: { fileId: string; result: ImageOperationResult } }
    | { type: 'ERROR', payload: { message: string, fileId?: string } };