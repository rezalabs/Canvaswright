import Link from 'next/link';

/**
 * Page header for the reading pages. It uses the same title treatment as the
 * tool pages so the reading pages do not look like a second product.
 */
export function PageHeader({
    title,
    lede,
}: {
    title: string;
    lede: string;
}) {
    return (
        <header className="border-b border-rule pb-6 pt-8 sm:pb-8 sm:pt-12">
            <h1 className="max-w-3xl font-display text-3xl font-bold text-ink sm:text-4xl">
                {title}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-ink-soft">{lede}</p>
        </header>
    );
}

/** Links to neighbouring pages, set beside the reading pages' main column. */
export function RelatedLinks({ items }: { items: { href: string; label: string; note: string }[] }) {
    return (
        <nav aria-label="Related pages" className="panel overflow-hidden">
            <div className="panel-head">
                <h2 className="panel-title">Related pages</h2>
            </div>
            <ul className="divide-y divide-rule">
                {items.map((item) => (
                    <li key={item.href}>
                        <Link
                            href={item.href}
                            className="group flex min-h-[44px] flex-col justify-center gap-0.5 px-4 py-2.5 transition-colors duration-quick hover:bg-well/60 focus-visible:outline-offset-[-2px]"
                        >
                            <span className="text-sm font-semibold text-accent-ink group-hover:underline group-hover:underline-offset-4">
                                {item.label}
                            </span>
                            <span className="text-xs text-ink-soft">{item.note}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
