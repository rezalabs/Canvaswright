import type { Metadata } from 'next';
import { APP_NAME, siteUrl } from './site';

/**
 * Social preview card. Social platforms do not render SVG previews, so the
 * card is a PNG rendered from public/og-image.svg, which stays as its source.
 *
 * The URL is absolute: Next resolves a relative image URL against
 * `metadataBase`, which already carries the base path, and a root-relative
 * path would therefore repeat it.
 */
export const SOCIAL_IMAGE = {
    url: siteUrl('/og-image.png'),
    width: 1200,
    height: 630,
    alt: `${APP_NAME}: private image tools that run in your browser`,
};

/**
 * Open Graph and Twitter metadata for one page.
 *
 * Next.js replaces a parent's `openGraph` and `twitter` objects whole when a
 * page sets its own, so every page states the shared fields (site name, card
 * type, image) through this helper rather than inheriting them.
 */
export function socialMetadata({
    title,
    description,
    path,
    twitterDescription = description,
}: {
    title: string;
    description: string;
    path: string;
    /** Shorter description for Twitter when the page uses a different one. */
    twitterDescription?: string;
}): Pick<Metadata, 'openGraph' | 'twitter'> {
    return {
        openGraph: {
            siteName: APP_NAME,
            type: 'website',
            title,
            description,
            url: siteUrl(path),
            images: [SOCIAL_IMAGE],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description: twitterDescription,
            images: [SOCIAL_IMAGE],
        },
    };
}
