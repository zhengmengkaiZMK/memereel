import type { MetadataRoute } from 'next';

import { defaultLocale, locales } from '@/config/locale';
import { envConfigs } from '@/config';

// Search and AI answer engines that must always see the public pages.
const SEARCH_AND_AI_BOTS = [
  'Googlebot',
  'Bingbot',
  'DuckDuckBot',
  'Applebot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'ClaudeBot',
  'Claude-User',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Meta-ExternalAgent',
  'Bytespider',
];

export default function robots(): MetadataRoute.Robots {
  const publicRules = {
    allow: '/',
    disallow: ['/api/', ...['admin', 'settings', 'activity', 'credits', 'checkout'].flatMap((path) =>
      locales.map((locale) => locale === defaultLocale ? `/${path}` : `/${locale}/${path}`)
    )],
  };
  return {
    rules: [
      ...SEARCH_AND_AI_BOTS.map((userAgent) => ({ userAgent, ...publicRules })),
      { userAgent: '*', ...publicRules },
    ],
    sitemap: `${envConfigs.app_url}/sitemap.xml`,
  };
}

