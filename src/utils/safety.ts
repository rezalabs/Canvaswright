import type { SafetyResult } from '../types/image';

export type VerdictTone = 'ok' | 'warn' | 'neutral';

export interface Verdict {
    title: string;
    detail: string;
    tone: VerdictTone;
}

/**
 * The verdict for one inspection, in the words the panel shows.
 *
 * Each state names only a check that actually ran. A file whose bytes match no
 * known signature is reported as unverified rather than as a match, and a file
 * that matches its declared type but carries EXIF markers is reported as
 * metadata found rather than as clean.
 */
export function describeVerdict(result: SafetyResult): Verdict {
    const declared = result.mimeType || 'an unknown type';

    if (result.detectedMimeType === null) {
        return {
            title: 'File type not verified',
            detail: `No known file signature matched, so the declared type (${declared}) could not be confirmed. The metadata check still applies.`,
            tone: 'neutral',
        };
    }

    if (result.detectedMimeType !== result.mimeType) {
        return {
            title: 'Review before sharing',
            detail: `The file signature says ${result.detectedMimeType}, but the file is declared as ${declared}.`,
            tone: 'warn',
        };
    }

    if (result.hasExifMarkers) {
        return {
            title: 'Metadata found',
            detail: 'The file type matches, but EXIF markers are present. Sanitize the image before sharing it.',
            tone: 'warn',
        };
    }

    return {
        title: 'No structural issues found',
        detail: 'The declared type matches the file signature, and no metadata markers were found.',
        tone: 'ok',
    };
}
