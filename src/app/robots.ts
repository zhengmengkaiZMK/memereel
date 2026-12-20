import type { MetadataRoute } from 'next';

import { defaultLocale, locales } from '@/config/locale';
import { envConfigs } from '@/config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', ...['admin', 'settings', 'activity', 'credits', 'checkout'].flatMap((path) =>
        locales.map((locale) => locale === defaultLocale ? `/${path}` : `/${locale}/${path}`)
      )],
    }],
    sitemap: `${envConfigs.app_url}/sitemap.xml`,
  };
}
