import type { Metadata } from 'next';
import Link from 'next/link';
import { Shrink, ArrowLeftRight, Crop, AppWindow, ShieldCheck, Layers } from 'lucide-react';
import { APP_NAME, siteUrl } from '../utils/site';
import { socialMetadata } from '../utils/metadata';

export const metadata: Metadata = {
    // The layout's title template applies only to child segments, so the
    // home page, which shares the layout's segment, states its suffix itself.
    title: { absolute: `Image Tools Index | ${APP_NAME}` },
    description: 'Choose a private, client-side image tool for compression, conversion, resizing, favicon generation, safety checks, or batch processing.',
    alternates: { canonical: siteUrl('/') },
    ...socialMetadata({
        title: `Image Tools Index | ${APP_NAME}`,
        description: 'Choose a private, client-side image tool. No uploads. No tracking.',
        path: '/',
    }),
};

/**
 * The index. Each entry states what the tool takes and what it returns, which
 * is what a visitor needs in order to pick one. The icon stays because it is a
 * faster recognition cue than the name at a glance.
 */
const tools = [
    {
        href: '/compress',
        name: 'Compress',
        icon: Shrink,
        description: 'Shrink JPEG and WebP files, re-encode PNG, and minify SVG, all locally in your browser.',
        input: 'JPEG, PNG, WebP, SVG',
        output: 'A processed image file',
    },
    {
        href: '/convert',
        name: 'Convert',
        icon: ArrowLeftRight,
        description: 'Change image formats between JPEG, PNG, WebP, and AVIF using browser-native encoders.',
        input: 'Any image your browser opens',
        output: 'JPEG, PNG, WebP, or AVIF',
    },
    {
        href: '/resize-crop',
        name: 'Resize & Crop',
        icon: Crop,
        description: 'Set exact pixel dimensions, scale proportionally, or crop to the area you need.',
        input: 'One image',
        output: 'A resized or cropped PNG, WebP, or JPEG',
    },
    {
        href: '/favicon',
        name: 'Favicon',
        icon: AppWindow,
        description: 'Generate favicon.ico and standard PNG icon sizes from one source image.',
        input: 'One image, ideally square',
        output: 'favicon.ico and five PNG icons',
    },
    {
        href: '/safety',
        name: 'Safety Check',
        icon: ShieldCheck,
        description: 'Inspect file signatures and metadata markers, then strip metadata before sharing an image.',
        input: 'JPEG, PNG, WebP',
        output: 'An inspection report and a sanitized copy',
    },
    {
        href: '/batch',
        name: 'Batch',
        icon: Layers,
        description: 'Queue multiple files for repeat compression or conversion work.',
        input: 'Many images at once',
        output: 'One processed file per image',
    },
];

const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${APP_NAME} image tools`,
    url: siteUrl('/'),
    itemListElement: tools.map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: tool.name,
        url: siteUrl(tool.href),
    })),
};

export default function HomePage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

            <div className="pb-6 pt-8 sm:pb-8 sm:pt-12">
                <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">
                    Private image tools
                </h1>
                <p className="mt-3 max-w-2xl text-base text-ink-soft">
                    Six tools for preparing images. Pick one to start. Your files are read and processed on
                    this device and are never uploaded.
                </p>
            </div>

            <nav aria-label="Image tools" className="panel overflow-hidden">
                <ul className="grid md:grid-cols-2">
                    {tools.map((tool) => {
                        const Icon = tool.icon;
                        return (
                            <li
                                key={tool.href}
                                className="border-b border-rule last:border-b-0 md:odd:border-r md:[&:nth-last-child(2):nth-child(odd)]:border-b-0"
                            >
                                <Link
                                    href={tool.href}
                                    className="group flex h-full gap-4 p-4 transition-colors duration-quick ease-standard hover:bg-well/60 focus-visible:outline-offset-[-2px] sm:p-5"
                                >
                                    <span
                                        className="lit flex h-12 w-12 shrink-0 items-center justify-center text-ink transition-colors duration-quick group-hover:border-accent-ink group-hover:text-accent-ink"
                                        aria-hidden="true"
                                    >
                                        <Icon size={22} strokeWidth={1.75} />
                                    </span>
                                    <div className="flex min-w-0 flex-1 flex-col">
                                        <h2 className="font-display text-xl font-bold text-ink group-hover:text-accent-ink">
                                            {tool.name}
                                        </h2>
                                        <p className="mt-1 text-sm text-ink-soft">
                                            {tool.description}
                                        </p>
                                        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-xs">
                                            <dt className="text-ink-faint">Takes</dt>
                                            <dd className="text-ink">{tool.input}</dd>
                                            <dt className="text-ink-faint">Returns</dt>
                                            <dd className="text-ink">{tool.output}</dd>
                                        </dl>
                                    </div>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </>
    );
}
