import type { Metadata } from 'next';
import BatchProcessor from '../../components/BatchProcessor';
import { APP_NAME, siteUrl } from '../../utils/site';
import { socialMetadata } from '../../utils/metadata';

export const metadata: Metadata = {
    title: 'Batch Image Processor',
    description: 'Process multiple images at once. Drag and drop your files to compress or convert them in bulk, 100% securely in your browser.',
    alternates: { canonical: siteUrl('/batch') },
    ...socialMetadata({ title: `Batch Image Processor | ${APP_NAME}`, description: 'Process multiple images at once, 100% in your browser.', path: '/batch' }),
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Batch Image Processor',
    url: siteUrl('/batch'),
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web Browser',
    description: 'Process multiple images at once. Drag and drop your files to compress or convert them in bulk, 100% securely in your browser.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    provider: { '@type': 'Organization', name: APP_NAME, url: siteUrl('/') },
};

export default function BatchPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <BatchProcessor />
        </>
    );
}
