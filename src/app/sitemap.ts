import type { MetadataRoute } from 'next';

import { locales } from '@/config/locale';
import { templateSlugs } from '@/shared/blocks/memereel/catalog';
import {
  bilingualIndexablePages,
  indexableBlogArticles,
} from '@/shared/lib/indexable-pages';
import { getLanguageAlternates, localizedSiteUrl } from '@/shared/lib/seo';
import { getPosts, PostStatus, PostType } from '@/shared/models/post';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The CMS article schema has no locale. A database override of a translated
  // article needs review before that article can appear in the sitemap again.
  const overrides = new Set(
    (await getPosts({
      type: PostType.ARTICLE,
      status: PostStatus.PUBLISHED,
      limit: 500,
    }).catch(() => [])).map(({ slug }) => slug)
  );
  const paths = [
    ...bilingualIndexablePages,
    ...templateSlugs.map((slug) => `/templates/${slug}`),
    ...indexableBlogArticles
      .filter((slug) => !overrides.has(slug))
      .map((slug) => `/blog/${slug}`),
  ];

  return paths.flatMap((path) => {
    const languages = getLanguageAlternates(path);
    return locales.map((locale) => ({
      url: localizedSiteUrl(path, locale),
      alternates: { languages },
    }));
  });
}
