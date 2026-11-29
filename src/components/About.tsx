import { Shield, ServerOff, EyeOff, WifiOff, FileCode } from 'lucide-react';
import { PageHeader, RelatedLinks } from './PageHeader';
import { GITHUB_REPOSITORY_URL } from '../utils/site';

const commitments = [
    {
        icon: ServerOff,
        title: '100% client-side processing',
        body: 'All compression, conversion, resizing, and analysis happens directly on your machine. Your images never touch our servers.',
    },
    {
        icon: EyeOff,
        title: 'No tracking or analytics',
        body: 'No Google Analytics, no Facebook Pixels, no tracking scripts. We have no interest in who you are or what you do here.',
    },
    {
        icon: Shield,
        title: 'No cookies, no logging',
        body: 'Your sessions are your own. We don\'t store your activity, IP address, or use cookies to identify you. The site is served by GitHub Pages, whose infrastructure records requests as any web host does; no image ever reaches it.',
    },
    {
        icon: WifiOff,
        title: 'Zero network dependency',
        body: 'All processing happens locally in your browser. No data is sent to external servers, and no network requests are made during image operations.',
    },
];

const verifySteps = [
    'Open the developer tools and switch to the Network panel.',
    'Choose an image and run any operation.',
    'Confirm that no request carries the file.',
];

export default function About() {
    return (
        <div className="pb-8">
            <PageHeader
                title="Privacy commitment"
                lede="Most free image tools take a copy of the file. This one is built so it cannot, and the source is public so you can check the claim rather than trust it."
            />

            <div className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
                <div className="min-w-0 space-y-10">
                    <div className="max-w-measure space-y-4 text-base text-ink-soft">
                        <p>
                            When you upload an image to compress or convert it, it usually travels to a remote server where
                            it can be stored, analysed, or exposed. That round trip is not a requirement of image
                            processing; it is a requirement of the server-side business model. Canvaswright was built the
                            other way round.
                        </p>
                        <p className="border-l-4 border-accent pl-4 text-lg font-medium text-ink">
                            The browser already has a decoder, an encoder, and a canvas. Everything these tools do runs on
                            those three things, on your device.
                        </p>
                    </div>

                    <section aria-labelledby="commitments-heading">
                        <h2 id="commitments-heading" className="mb-4 font-display text-2xl font-bold text-ink">
                            What that means in practice
                        </h2>
                        <ul className="panel grid overflow-hidden sm:grid-cols-2">
                            {commitments.map(({ icon: Icon, title, body }) => (
                                <li
                                    key={title}
                                    className="border-b border-rule p-4 last:border-b-0 sm:odd:border-r sm:[&:nth-last-child(2):nth-child(odd)]:border-b-0 sm:p-5"
                                >
                                    <div className="mb-1.5 flex items-center gap-2.5">
                                        <Icon size={18} className="shrink-0 text-accent-ink" aria-hidden="true" />
                                        <h3 className="text-base font-semibold text-ink">{title}</h3>
                                    </div>
                                    <p className="text-sm text-ink-soft">{body}</p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section aria-labelledby="verify-heading" className="panel">
                        <div className="panel-head">
                            <h2 id="verify-heading" className="panel-title">Verify it yourself</h2>
                            <FileCode size={16} className="text-ink-soft" aria-hidden="true" />
                        </div>
                        <div className="space-y-4 p-4 sm:p-5">
                            <p className="text-sm text-ink-soft">
                                Because all code runs in your browser, you can open the network panel, process an image,
                                and confirm that no request carries it. Trust is earned through transparency, and the
                                full source is on{' '}
                                <a
                                    href={GITHUB_REPOSITORY_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-accent-ink underline decoration-1 underline-offset-4 hover:decoration-2"
                                >
                                    GitHub
                                </a>
                                .
                            </p>
                            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink-soft marker:font-semibold marker:text-accent-ink">
                                {verifySteps.map((step) => (
                                    <li key={step} className="pl-1">{step}</li>
                                ))}
                            </ol>
                        </div>
                    </section>
                </div>

                <aside className="space-y-4">
                    <RelatedLinks
                        items={[
                            { href: '/learn', label: 'Learn image processing', note: 'Reference guide' },
                            { href: '/safety', label: 'Check an image', note: 'Metadata inspection' },
                            { href: '/api', label: 'API & code snippets', note: 'Browser APIs' },
                        ]}
                    />
                </aside>
            </div>
        </div>
    );
}
