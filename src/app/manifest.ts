import type { MetadataRoute } from 'next';
import { APP_NAME, publicAssetPath } from '../utils/site';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: APP_NAME,
        short_name: APP_NAME,
        display: 'standalone',
        start_url: publicAssetPath('/'),
        background_color: '#171310',
        theme_color: '#171310',
        icons: [
            {
                src: publicAssetPath('/icon.svg'),
                sizes: 'any',
                type: 'image/svg+xml',
            },
        ],
    };
}
