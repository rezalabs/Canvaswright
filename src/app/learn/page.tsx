import type { Metadata } from 'next';
import Learn from '../../components/Learn';
import { APP_NAME, siteUrl } from '../../utils/site';
import { socialMetadata } from '../../utils/metadata';

export const metadata: Metadata = {
    title: 'Learn Image Processing',
    description: 'Learn about image compression, conversion, and processing techniques. Understand how modern browser APIs handle images client-side.',
    alternates: { canonical: siteUrl('/learn') },
    ...socialMetadata({ title: `Learn Image Processing | ${APP_NAME}`, description: 'Learn about image compression, conversion, and processing techniques.', path: '/learn' }),
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Mastering Digital Images',
    description: 'A comprehensive deep-dive into the science of digital imaging, compression algorithms, resolution, web performance, and the importance of client-side privacy.',
    url: siteUrl('/learn'),
    author: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
    publisher: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
    datePublished: '2026-02-20',
    dateModified: '2026-02-20',
};

export default function LearnPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <Learn />
        </>
    );
}
