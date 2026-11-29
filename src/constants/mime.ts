/**
 * MIME type constants for image formats
 * Centralized magic strings for image MIME types
 */

const MIME_TYPES = {
    // Raster formats
    JPEG: 'image/jpeg',
    PNG: 'image/png',
    WEBP: 'image/webp',
    AVIF: 'image/avif',

    // Vector formats
    SVG: 'image/svg+xml',

    // ICO format
    ICO: 'image/x-icon',

    // Wildcards
    ANY_IMAGE: 'image/*',
    IMAGE_PREFIX: 'image/',
} as const;

// Individual exports for convenience
export const MIME_JPEG = MIME_TYPES.JPEG;
export const MIME_PNG = MIME_TYPES.PNG;
export const MIME_WEBP = MIME_TYPES.WEBP;
export const MIME_AVIF = MIME_TYPES.AVIF;
export const MIME_SVG = MIME_TYPES.SVG;
export const MIME_ICO = MIME_TYPES.ICO;
export const MIME_ANY_IMAGE = MIME_TYPES.ANY_IMAGE;
export const MIME_IMAGE_PREFIX = MIME_TYPES.IMAGE_PREFIX;
