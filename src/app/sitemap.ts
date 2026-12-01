import type { MetadataRoute } from 'next';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { templateSlugs } from '@/shared/blocks/memereel/catalog';
import { getPosts, getPostsAndCategories, PostStatus, PostType } from '@/shared/models/post';

export const dynamic = 'force-dynamic';

const pages = [
  '/', '/ai-image-generator', '/ai-video-generator', '/ai-music-generator',
  '/trends', '/templates', ...templateSlugs.map((slug) => `/templates/${slug}`), '/ai-influencer',
  '/reference-studio', '/pricing', '/subscribe', '/blog', '/docs',
  '/privacy-policy', '/terms-of-service', '/updates',
];

function localizedUrl(locale: string, path: string) {
  const prefix = locale === defaultLocale ? '' : `/${locale}`;
  return `${envConfigs.app_url}${prefix}${path === '/' ? '' : path}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();
  const managedPages = await getPosts({ type: PostType.PAGE, status: PostStatus.PUBLISHED, limit: 500 }).catch(() => []);
  for (const locale of locales) {
    for (const page of pages) {
      const url = localizedUrl(locale, page);
      entries.set(url, { url, alternates: { languages: Object.fromEntries(locales.map((language) => [language, localizedUrl(language, page)])) } });
    }
    for (const page of managedPages) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(page.slug)) continue;
      const url = localizedUrl(locale, `/p/${page.slug}`);
      entries.set(url, { url, lastModified: page.updatedAt });
    }
    const { posts } = await getPostsAndCategories({ locale, page: 1, limit: 500 });
    for (const post of posts) {
      if (!post.slug || !/^[a-zA-Z0-9_-]+$/.test(post.slug)) continue;
      const url = localizedUrl(locale, `/blog/${post.slug}`);
      const date = post.updated_at || post.published_at;
      const lastModified = date ? new Date(date) : undefined;
      entries.set(url, { url, ...((lastModified && Number.isFinite(lastModified.getTime())) ? { lastModified } : {}) });
    }
  }
  return [...entries.values()];
}
