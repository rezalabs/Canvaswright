import type { Metadata } from 'next';
import ImageTools from '../../components/ImageTools/ImageTools';
import { APP_NAME, siteUrl } from '../../utils/site';
import { socialMetadata } from '../../utils/metadata';

export const metadata: Metadata = {
    title: 'Image Resizer & Cropper',
    description: 'Resize and crop images online. Set exact dimensions in pixels or percentage. Supports JPEG, PNG, WebP formats with client-side processing.',
    alternates: { canonical: siteUrl('/resize-crop') },
    ...socialMetadata({ title: `Image Resizer & Cropper | ${APP_NAME}`, description: 'Resize and crop images with exact pixel dimensions. 100% client-side.', path: '/resize-crop' }),
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Image Resizer & Cropper',
    url: siteUrl('/resize-crop'),
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web Browser',
    description: 'Resize and crop images online. Set exact dimensions in pixels or percentage. Supports JPEG, PNG, WebP formats with client-side processing.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    provider: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
};

export default function ResizeCropPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ImageTools initialTab="resize-crop" />
        </>
    );
}
