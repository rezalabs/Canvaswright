import type { Metadata } from 'next';
import Link from 'next/link';
import { Sofia_Sans, Sofia_Sans_Condensed } from 'next/font/google';
import { Providers } from './Providers';
import Header from '../components/UI/Header';
import { referenceItems } from '../components/UI/navigation';
import { SOCIAL_IMAGE } from '../utils/metadata';
import Wordmark from '../components/Wordmark';
import {
    APP_DESCRIPTION,
    APP_NAME,
    GITHUB_REPOSITORY_URL,
    publicAssetPath,
    REZALABS_URL,
    SITE_URL,
    siteUrl,
} from '../utils/site';
import './globals.css';

/**
 * Sofia Sans carries interface and reading text, and its condensed cut carries
 * page titles and tool names. The two share one skeleton, so they differ only
 * in width. Both are variable on the weight axis, so each is a single file.
 * Measurements use Sofia Sans with tabular figures; code blocks use the
 * platform monospace face and load nothing.
 */
const sofiaSans = Sofia_Sans({
    subsets: ['latin'],
    variable: '--font-sofia',
    display: 'swap',
    fallback: ['Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif'],
    adjustFontFallback: true,
});

const sofiaSansCondensed = Sofia_Sans_Condensed({
    subsets: ['latin'],
    variable: '--font-sofia-condensed',
    display: 'swap',
    fallback: ['Arial Narrow', 'Helvetica Neue', 'Arial', 'sans-serif'],
    adjustFontFallback: true,
});

export const metadata: Metadata = {
    title: {
        default: `${APP_NAME} | Private Browser Image Tools`,
        template: `%s | ${APP_NAME}`,
    },
    description: APP_DESCRIPTION,
    metadataBase: new URL(SITE_URL),
    openGraph: {
        siteName: APP_NAME,
        type: 'website',
        images: [SOCIAL_IMAGE],
    },
    twitter: {
        card: 'summary_large_image',
        images: [SOCIAL_IMAGE],
    },
    manifest: publicAssetPath('/manifest.webmanifest'),
    icons: { icon: publicAssetPath('/icon.svg') },
};

const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: APP_NAME,
    url: siteUrl('/'),
    description: APP_DESCRIPTION,
};

const footerLinkClass =
    'rounded-sm text-sm font-medium text-ink-soft underline-offset-4 transition-colors duration-quick hover:text-accent-ink hover:underline';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning className={`${sofiaSans.variable} ${sofiaSansCondensed.variable}`}>
            <body className="font-sans antialiased">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
                />
                {/*
                  Apply the stored theme before first paint. Without this the
                  document renders in the light theme and switches after
                  hydration, which flashes the wrong theme and makes any
                  mid-transition colour sample the wrong value.
                */}
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`,
                    }}
                />
                <a href="#main" className="skip-link">Skip to content</a>
                <Providers>
                    <div className="flex min-h-screen flex-col bg-field text-ink">
                        <Header />
                        <main id="main" className="mx-auto w-full max-w-shell flex-1 px-4 sm:px-6 lg:px-8">
                            {children}
                        </main>
                        <footer className="site-footer mt-16 border-t border-rule">
                            <div className="mx-auto flex max-w-shell flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                                <div className="flex items-center gap-2.5">
                                    <Wordmark size={22} />
                                    <span className="text-sm text-ink-soft">
                                        {APP_NAME} by{' '}
                                        <a
                                            href={REZALABS_URL}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-medium text-ink underline decoration-edge decoration-1 underline-offset-4 transition-colors duration-quick hover:text-accent-ink hover:decoration-accent-ink"
                                        >
                                            RezaLabs
                                        </a>
                                        , © {new Date().getFullYear()}
                                    </span>
                                </div>
                                <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
                                    {referenceItems.map((link) => (
                                        <Link key={link.to} href={link.to} className={footerLinkClass}>
                                            {link.label}
                                        </Link>
                                    ))}
                                    <a
                                        href={GITHUB_REPOSITORY_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={footerLinkClass}
                                    >
                                        GitHub
                                    </a>
                                    <a
                                        href="https://ko-fi.com/rezalabs"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={footerLinkClass}
                                    >
                                        Buy me a coffee
                                    </a>
                                </nav>
                            </div>
                        </footer>
                    </div>
                </Providers>
            </body>
        </html>
    );
}
