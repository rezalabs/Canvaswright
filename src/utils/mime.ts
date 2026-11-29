import { MIME_AVIF, MIME_JPEG, MIME_PNG, MIME_SVG, MIME_WEBP } from '../constants/mime';

/**
 * File extensions for the image types this app produces.
 *
 * A browser reports the type it actually encoded in `Blob.type`, which is not
 * always the type that was requested: canvas encoding falls back to PNG for any
 * format the browser cannot encode. Naming a file from the blob's own type
 * keeps the extension honest.
 */
const EXTENSION_BY_MIME: Record<string, string> = {
    [MIME_JPEG]: 'jpg',
    [MIME_PNG]: 'png',
    [MIME_WEBP]: 'webp',
    [MIME_AVIF]: 'avif',
    [MIME_SVG]: 'svg',
};

export function extensionForMime(mimeType: string, fallback: string): string {
    return EXTENSION_BY_MIME[mimeType] ?? fallback;
}
