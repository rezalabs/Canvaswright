/**
 * Site navigation entries, shared by the header (a client component) and the
 * footer in the root layout (a server component). Kept in a plain module so
 * both can import the arrays themselves.
 */
export interface NavItem {
    to: string;
    label: string;
}

/** The six working tools, in the order they appear everywhere. */
export const toolItems: NavItem[] = [
    { to: '/compress', label: 'Compress' },
    { to: '/convert', label: 'Convert' },
    { to: '/resize-crop', label: 'Resize' },
    { to: '/favicon', label: 'Favicon' },
    { to: '/safety', label: 'Safety' },
    { to: '/batch', label: 'Batch' },
];

/** Reading pages about the tools and the project. */
export const referenceItems: NavItem[] = [
    { to: '/learn', label: 'Learn' },
    { to: '/api', label: 'API' },
    { to: '/about', label: 'About' },
];
