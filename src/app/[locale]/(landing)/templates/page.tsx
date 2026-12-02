import { getTranslations, setRequestLocale } from 'next-intl/server';

import { loadCatalog } from '@/shared/blocks/memereel/catalog-data';
import { TemplateLibrary } from '@/shared/blocks/memereel/template-library';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({
  metadataKey: 'memeCatalog.library.metadata',
  canonicalUrl: '/templates',
});

export default async function TemplatesPage({
  params,
  searchParams,
}: Readonly<{
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sort?: string | string[] }>;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, templates, { sort }] = await Promise.all([
    getTranslations('memeCatalog.library'),
    loadCatalog(locale),
    searchParams,
  ]);
  const initialSort = sort === 'latest' ? 'latest' : 'catalog';

  return (
    <main className="meme-wrap meme-library">
      <div className="meme-intro">
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
      </div>
      <TemplateLibrary key={initialSort} templates={templates} initialSort={initialSort} />
    </main>
  );
}
