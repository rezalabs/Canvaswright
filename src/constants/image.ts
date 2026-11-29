/**
 * Image processing constants
 * Centralized magic numbers related to image operations
 */

// Quality settings (0-1 scale)
export const DEFAULT_JPEG_QUALITY = 0.8;
export const DEFAULT_WEBP_QUALITY = 0.8;
export const DEFAULT_CONVERT_QUALITY = 0.85;
export const MIN_QUALITY = 0.1;
export const MAX_QUALITY = 1.0;
export const QUALITY_STEP = 0.05;

// Display names for the format identifiers used in operations
export const FORMAT_LABELS = {
    jpeg: 'JPEG',
    png: 'PNG',
    webp: 'WebP',
    avif: 'AVIF',
    svg: 'SVG',
} as const;

// Worker timeout (milliseconds)
export const WORKER_TIMEOUT_MS = 30000;

// Favicon sizes
export const FAVICON_SIZES = [16, 32, 180, 192, 512] as const;
export const APPLE_TOUCH_ICON_SIZE = 180;
