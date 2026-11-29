import type { Metadata } from 'next';
import ImageTools from '../../components/ImageTools/ImageTools';
import { APP_NAME, siteUrl } from '../../utils/site';
import { socialMetadata } from '../../utils/metadata';

export const metadata: Metadata = {
    title: 'Favicon Generator - Create ICO and PNG Icons',
    description: 'Generate favicon.ico and PNG icons from any image. Creates all standard sizes (16x16, 32x32, 180x180, 192x192, 512x512) automatically. Fast, free, and private.',
    alternates: { canonical: siteUrl('/favicon') },
    ...socialMetadata({ title: `Favicon Generator - Create ICO and PNG Icons | ${APP_NAME}`, description: 'Generate favicon sets from any image. 100% client-side.', path: '/favicon' }),
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Favicon Generator',
    url: siteUrl('/favicon'),
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web Browser',
    description: 'Generate favicon.ico and PNG icons from any image. Creates all standard sizes (16x16, 32x32, 180x180, 192x192, 512x512) automatically.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    provider: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
};

export default function FaviconPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ImageTools initialTab="favicon" />
        </>
    );
}
