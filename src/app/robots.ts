import type { MetadataRoute } from 'next';

import { envConfigs } from '@/config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', ...['admin', 'settings', 'activity', 'credits', 'checkout'].flatMap((path) => [`/${path}`, `/zh/${path}`])],
    }],
    sitemap: `${envConfigs.app_url}/sitemap.xml`,
  };
}
