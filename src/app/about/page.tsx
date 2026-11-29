import type { Metadata } from 'next';
import About from '../../components/About';
import { APP_NAME, siteUrl } from '../../utils/site';
import { socialMetadata } from '../../utils/metadata';

export const metadata: Metadata = {
    title: 'About | Privacy-First Image Tools',
    description: 'Learn about our commitment to privacy. All image processing is done 100% in your browser, ensuring your photos and data are never uploaded or stored.',
    alternates: { canonical: siteUrl('/about') },
    ...socialMetadata({
        title: `About | Privacy-First Image Tools | ${APP_NAME}`,
        description: 'All image processing is done 100% in your browser, ensuring your photos and data are never uploaded or stored.',
        twitterDescription: 'All image processing is done 100% in your browser, no uploads, no tracking.',
        path: '/about',
    }),
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `About ${APP_NAME}`,
    description: 'Learn about our commitment to privacy. All image processing is done 100% in your browser, ensuring your photos and data are never uploaded or stored.',
    url: siteUrl('/about'),
    publisher: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
};

export default function AboutPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <About />
        </>
    );
}
