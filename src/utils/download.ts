/**
 * Triggers a browser download for a blob.
 * Creates a temporary anchor element, triggers the download, and cleans up.
 *
 * @param blob The blob to download
 * @param fileName The filename to save as
 */
export function downloadBlob(blob: Blob, fileName: string): void {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
}
