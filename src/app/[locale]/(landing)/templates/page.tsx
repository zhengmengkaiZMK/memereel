import { Suspense } from 'react';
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
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, templates] = await Promise.all([
    getTranslations('memeCatalog.library'),
    loadCatalog(locale),
  ]);

  return (
    <main className="meme-wrap meme-library">
      <div className="meme-intro">
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
      </div>
      <Suspense fallback={<TemplateLibrary templates={templates} initialSort="latest" />}>
        <TemplateLibrary templates={templates} initialSort="latest" syncSortFromUrl />
      </Suspense>
    </main>
  );
}
