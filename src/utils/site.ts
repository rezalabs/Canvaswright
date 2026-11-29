export const APP_NAME = 'Canvaswright';
export const APP_DESCRIPTION = 'Private image tools, shaped in your browser. Compress, convert, resize, inspect, and prepare images without uploads or tracking.';
export const GITHUB_REPOSITORY_URL = 'https://github.com/rezalabs/Canvaswright';
export const REZALABS_URL = 'https://rezalabs.com';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? '';
const normalizedBasePath = rawBasePath === ''
    ? ''
    : `/${rawBasePath.replace(/^\/+|\/+$/g, '')}`;

// An empty value counts as unset, so a build argument or an empty line in a
// .env file falls back to the published site instead of producing a URL with
// no origin.
const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://rezalabs.github.io';
const normalizedSiteUrl = rawSiteUrl.replace(/\/+$/g, '');

const BASE_PATH = normalizedBasePath;
export const SITE_URL = `${normalizedSiteUrl}${BASE_PATH}`;

export function siteUrl(path = '/') {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${SITE_URL}${normalizedPath === '/' ? '' : normalizedPath}`;
}

export function publicAssetPath(path: string) {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${BASE_PATH}${normalizedPath}`;
}
