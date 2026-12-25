import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { getThemePage } from '@/core/theme';
import { envConfigs } from '@/config';
import { indexableLocales, isIndexableBlogArticle } from '@/shared/lib/indexable-pages';
import { getLanguageAlternates, localizedSiteUrl } from '@/shared/lib/seo';
import { getPost } from '@/shared/models/post';
import { DynamicPage } from '@/shared/types/blocks/landing';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t = await getTranslations('pages.blog.metadata');

  const path = `/blog/${slug}`;
  const canonicalUrl = localizedSiteUrl(path, locale);

  const post = await getPost({ slug, locale });
  if (!post) {
    notFound();
  }

  const indexable = !post.fromCms && isIndexableBlogArticle(slug) && indexableLocales(path).includes(locale);
  const ogImage = new URL(post.image || envConfigs.app_preview_image, envConfigs.app_url).href;
  const isoDate = post.published_at || undefined;

  return {
    title: `${post.title} | ${t('title')}`,
    description: post.description,
    keywords: post.keywords || undefined,
    alternates: {
      canonical: canonicalUrl,
      languages: indexable ? getLanguageAlternates(path) : undefined,
    },
    robots: { index: indexable, follow: true },
    openGraph: {
      type: 'article' as const,
      url: canonicalUrl,
      title: post.title,
      description: post.description,
      siteName: 'MemeReel',
      publishedTime: isoDate,
      authors: post.author_name ? [post.author_name] : undefined,
      images: ogImage ? [{ url: ogImage }] : undefined,
      locale: locale === 'zh' ? 'zh_CN' : locale === 'en' ? 'en_US' : locale,
    },
    twitter: {
      card: ogImage ? ('summary_large_image' as const) : ('summary' as const),
      title: post.title,
      description: post.description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const post = await getPost({ slug, locale });

  if (!post) {
    notFound();
  }

  // Article JSON-LD for search engines and AI answer engines (SEO + GEO)
  const postUrl = localizedSiteUrl(`/blog/${slug}`, locale);
  const isoDate = post.published_at || undefined;
  const modifiedDate = post.updated_at || isoDate;
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    keywords: post.keywords || undefined,
    image: new URL(post.image || envConfigs.app_preview_image, envConfigs.app_url).href,
    datePublished: isoDate,
    dateModified: modifiedDate,
    author: post.author_name
      ? {
          '@type': post.author_name === 'MemeReel Editorial' ? 'Organization' : 'Person',
          name: post.author_name,
          ...(post.author_url
            ? { url: `${envConfigs.app_url}${post.author_url}` }
            : {}),
          ...(post.author_role ? { jobTitle: post.author_role } : {}),
        }
      : undefined,
    publisher: {
      '@type': 'Organization',
      name: 'MemeReel',
      url: envConfigs.app_url,
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
    inLanguage: locale === 'zh' ? 'zh-CN' : locale,
  };

  // build page sections
  const page: DynamicPage = {
    sections: {
      blogDetail: {
        block: 'blog-detail',
        data: {
          post,
        },
      },
    },
  };

  const Page = await getThemePage('dynamic-page');

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }}
      />
      <Page locale={locale} page={page} />
    </>
  );
}
