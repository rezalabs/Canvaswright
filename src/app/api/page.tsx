import type { Metadata } from 'next';
import API from '../../components/API';
import { APP_NAME, siteUrl } from '../../utils/site';
import { socialMetadata } from '../../utils/metadata';

export const metadata: Metadata = {
    title: 'API & Code Snippets',
    description: 'Programmatically manipulate images with the browser Canvas API, Web Workers, and File API, with copy-paste JavaScript snippets to resize, convert, and read pixel data. All processing happens client-side for maximum privacy.',
    alternates: { canonical: siteUrl('/api') },
    ...socialMetadata({ title: `API & Code Snippets | ${APP_NAME}`, description: 'Programmatic image manipulation using browser Canvas API and Web Workers, with copy-paste snippets.', path: '/api' }),
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: 'API & Code Snippets',
    description: 'Learn how to programmatically manipulate images using browser Canvas API, Web Workers, and File API, with copy-paste JavaScript snippets for resizing, converting, and reading pixel data.',
    url: siteUrl('/api'),
    author: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
    publisher: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
    datePublished: '2026-02-20',
    dateModified: '2026-11-17',
};

export default function ApiPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <API />
        </>
    );
}
