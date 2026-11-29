import type { Metadata } from 'next';
import ImageTools from '../../components/ImageTools/ImageTools';
import { APP_NAME, siteUrl } from '../../utils/site';
import { socialMetadata } from '../../utils/metadata';

export const metadata: Metadata = {
    title: 'Image Converter - JPEG, PNG, WebP, AVIF',
    description: 'Convert images between JPEG, PNG, WebP, and AVIF formats. Fast, free, and private. All conversion happens in your browser with no server uploads.',
    alternates: { canonical: siteUrl('/convert') },
    ...socialMetadata({ title: `Image Converter - JPEG, PNG, WebP, AVIF | ${APP_NAME}`, description: 'Convert between JPEG, PNG, WebP, and AVIF. 100% client-side.', path: '/convert' }),
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Image Converter',
    url: siteUrl('/convert'),
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web Browser',
    description: 'Convert images between JPEG, PNG, WebP, and AVIF formats. Fast, free, and private. All conversion happens in your browser with no server uploads.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    provider: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
};

export default function ConvertPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ImageTools initialTab="convert" />
        </>
    );
}
