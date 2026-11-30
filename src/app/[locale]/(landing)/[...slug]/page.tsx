import { notFound } from 'next/navigation';
import { getMessages, setRequestLocale } from 'next-intl/server';

import { getThemePage } from '@/core/theme';
import { getMetadata } from '@/shared/lib/seo';
import { getLocalPage } from '@/shared/models/post';
import { type DynamicPage as DynamicPageContent } from '@/shared/types/blocks/landing';

export const revalidate = 300;

type Params = Promise<{ locale: string; slug: string[] }>;
type DynamicPageEntry = {
  page?: DynamicPageContent;
  metadata?: { title?: string; description?: string };
};

async function resolvePage(params: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  if (slug.some((part) => !/^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(part))) notFound();

  const path = slug.join('/');
  const localPage = await getLocalPage({ slug: path, locale });
  if (localPage) {
    return { path, localPage, metadata: { title: localPage.title, description: localPage.description } };
  }

  const messages = await getMessages({ locale });
  const entry = slug.reduce<unknown>((current, segment) => {
    if (!current || typeof current !== 'object' || !Object.hasOwn(current, segment)) return undefined;
    return (current as Record<string, unknown>)[segment];
  }, messages.pages) as DynamicPageEntry | undefined;
  if (!entry?.page) notFound();
  return { path, dynamicPage: entry.page, metadata: entry.metadata };
}

export async function generateMetadata({ params }: { params: Params }) {
  const page = await resolvePage(params);
  return getMetadata({ ...page.metadata, canonicalUrl: '/' + page.path })({ params });
}

export default async function DynamicPage({ params }: { params: Params }) {
  const { locale } = await params;
  const page = await resolvePage(params);
  if (page.localPage) {
    const Page = await getThemePage('static-page');
    return <Page locale={locale} post={page.localPage} />;
  }

  const Page = await getThemePage('dynamic-page');
  return <Page locale={locale} page={page.dynamicPage} />;
}
