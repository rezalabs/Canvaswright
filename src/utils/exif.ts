/**
 * EXIF marker detection over a file's leading bytes.
 *
 * The scan looks for the ASCII signature "Exif" anywhere in the buffer, which
 * is where a JPEG APP1 and most other metadata containers carry their tag. It
 * is a presence check, not a parser: a hit means metadata markers were found,
 * not that the metadata is valid or complete.
 */
const EXIF_MARKER = 'Exif';

export function hasExifMarker(bytes: Uint8Array): boolean {
    const length = EXIF_MARKER.length;
    // The last start position that still has a full marker left is
    // bytes.length - length, so the loop must include it.
    for (let i = 0; i + length <= bytes.length; i += 1) {
        let matched = true;
        for (let j = 0; j < length; j += 1) {
            if (bytes[i + j] !== EXIF_MARKER.charCodeAt(j)) {
                matched = false;
                break;
            }
        }
        if (matched) return true;
    }
    return false;
}
