import type { Metadata } from 'next';
import ImageTools from '../../components/ImageTools/ImageTools';
import { APP_NAME, siteUrl } from '../../utils/site';
import { socialMetadata } from '../../utils/metadata';

export const metadata: Metadata = {
    title: 'Safety Checker - Metadata & File Signature Check',
    description: 'Check images for file signature mismatches and metadata markers. Inspect EXIF presence, then sanitize photos before sharing them online.',
    alternates: { canonical: siteUrl('/safety') },
    ...socialMetadata({ title: `Safety Checker - Metadata & File Signature Check | ${APP_NAME}`, description: 'Detect EXIF metadata and file signature mismatches. 100% client-side.', path: '/safety' }),
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Image Safety Checker',
    url: siteUrl('/safety'),
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'Web Browser',
    description: 'Check images for file signature mismatches and metadata markers. Inspect EXIF presence, then sanitize photos before sharing them online.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    provider: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
};

export default function SafetyPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ImageTools initialTab="safety" />
        </>
    );
}
