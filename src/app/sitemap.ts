import type { MetadataRoute } from 'next';
import { siteUrl } from '../utils/site';

export const dynamic = 'force-static';

const routes = [
    { path: '/', priority: 1.0, changeFrequency: 'monthly' },
    { path: '/compress', priority: 0.95, changeFrequency: 'monthly' },
    { path: '/convert', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/resize-crop', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/favicon', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/safety', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/batch', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/learn', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/api', priority: 0.5, changeFrequency: 'yearly' },
    { path: '/about', priority: 0.6, changeFrequency: 'yearly' },
] satisfies Array<{
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
}>;

export default function sitemap(): MetadataRoute.Sitemap {
    return routes.map((route) => {
        const url = siteUrl(route.path);
        return {
            // The export sets trailingSlash, so the canonical form of every
            // address ends in a slash and the sitemap states the same form.
            url: url.endsWith('/') ? url : `${url}/`,
            lastModified: '2026-11-29',
            changeFrequency: route.changeFrequency,
            priority: route.priority,
        };
    });
}
