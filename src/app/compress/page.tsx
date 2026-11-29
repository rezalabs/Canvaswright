import type { Metadata } from 'next';
import ImageTools from '../../components/ImageTools/ImageTools';
import { APP_NAME, siteUrl } from '../../utils/site';
import { socialMetadata } from '../../utils/metadata';

export const metadata: Metadata = {
    title: 'Image Compressor - Reduce File Size',
    description: 'Free online image compressor. Reduce JPEG and WebP file sizes with a quality setting you control, entirely in your browser. No uploads, no tracking.',
    alternates: { canonical: siteUrl('/compress') },
    ...socialMetadata({ title: `Image Compressor - Reduce File Size | ${APP_NAME}`, description: 'Reduce JPEG and WebP file sizes with a quality setting you control. 100% client-side.', path: '/compress' }),
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Image Compressor',
    url: siteUrl('/compress'),
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web Browser',
    description: 'Free online image compressor. Reduce JPEG and WebP file sizes with a quality setting you control, entirely in your browser.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    provider: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
};

export default function CompressPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ImageTools initialTab="compress" />
        </>
    );
}
