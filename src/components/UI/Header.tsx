'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { APP_NAME } from '../../utils/site';
import Toggle from './Toggle';
import Wordmark from '../Wordmark';
import { referenceItems, toolItems, type NavItem } from './navigation';

const mobileGroups = [
    { label: 'Tools', items: toolItems },
    { label: 'Reference', items: referenceItems },
];

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setIsMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isMenuOpen]);

    useEffect(() => {
        if (!isMenuOpen) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsMenuOpen(false);
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isMenuOpen]);

    const isActive = (to: string) => pathname === to || pathname === `${to}/`;

    const barLink = ({ to, label }: NavItem, quiet: boolean) => {
        const active = isActive(to);
        return (
            <li key={to}>
                <Link
                    href={to}
                    aria-current={active ? 'page' : undefined}
                    className={`flex h-9 items-center rounded-control px-3 text-sm transition-colors duration-quick ease-standard ${
                        active
                            ? 'bg-accent-subtle font-semibold text-accent-ink'
                            : `font-medium hover:bg-well hover:text-ink ${quiet ? 'text-ink-faint' : 'text-ink-soft'}`
                    }`}
                >
                    {label}
                </Link>
            </li>
        );
    };

    return (
        <>
            <header className="site-header sticky top-0 z-50 border-b border-rule bg-field/90 backdrop-blur-sm">
                <div className="mx-auto flex h-14 max-w-shell items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="flex items-center gap-2 rounded-control py-1"
                        aria-label={`${APP_NAME} home`}
                    >
                        <Wordmark size={28} />
                        <span className="font-display text-xl font-bold leading-none text-ink">
                            {APP_NAME}
                        </span>
                    </Link>

                    <nav aria-label="Primary" className="hidden lg:block">
                        <ul className="flex items-center gap-0.5">
                            {toolItems.map((item) => barLink(item, false))}
                        </ul>
                    </nav>

                    <div className="flex items-center gap-1">
                        <nav aria-label="Reference" className="hidden xl:block">
                            <ul className="flex items-center gap-0.5 border-r border-rule pr-2">
                                {referenceItems.map((item) => barLink(item, true))}
                            </ul>
                        </nav>
                        <Toggle label="Toggle theme" />
                        <button
                            type="button"
                            className="icon-btn h-10 w-10 focus-visible:outline-offset-0 lg:hidden"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                            aria-expanded={isMenuOpen}
                            aria-controls="mobile-menu"
                        >
                            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </header>

            <div
                id="mobile-menu"
                hidden={!isMenuOpen}
                className="no-print fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto border-t border-rule bg-field lg:hidden"
            >
                <nav className="mx-auto max-w-shell px-4 py-5 sm:px-6" aria-label="Primary mobile">
                    {mobileGroups.map((group) => (
                        <div key={group.label} className="mb-6">
                            <p className="field-label mb-1.5 px-3">{group.label}</p>
                            <ul className="space-y-0.5">
                                {group.items.map(({ to, label }) => {
                                    const active = isActive(to);
                                    return (
                                        <li key={to}>
                                            <Link
                                                href={to}
                                                onClick={() => setIsMenuOpen(false)}
                                                aria-current={active ? 'page' : undefined}
                                                className={`flex min-h-[44px] items-center justify-between gap-3 rounded-control px-3 py-2.5 text-base transition-colors duration-quick ${
                                                    active
                                                        ? 'bg-accent-subtle font-semibold text-accent-ink'
                                                        : 'font-medium text-ink-soft hover:bg-well hover:text-ink'
                                                }`}
                                            >
                                                {label}
                                                {active && <span className="text-sm font-medium">Current page</span>}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>
            </div>
        </>
    );
}
