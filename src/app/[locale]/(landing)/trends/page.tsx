import { getTranslations, setRequestLocale } from 'next-intl/server';

import { loadCatalog } from '@/shared/blocks/memereel/catalog-data';
import { TemplateGrid } from '@/shared/blocks/memereel/template-library';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({
  metadataKey: 'memeCatalog.trends.metadata',
  canonicalUrl: '/trends',
});

export default async function TrendsPage({
  params,
}: Readonly<{ params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, catalog] = await Promise.all([
    getTranslations('memeCatalog.trends'),
    loadCatalog(locale),
  ]);

  return (
    <main className="meme-wrap">
      <div className="meme-intro">
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
        <p className="meme-editorial-note">{t('demo')}</p>
      </div>
      <section className="meme-section" aria-labelledby="editorial-picks">
        <div className="meme-section-heading">
          <h2 id="editorial-picks">{t('picksTitle')}</h2>
          <p>{t('picksDescription')}</p>
        </div>
        <TemplateGrid templates={catalog.slice(0, 9)} editorial />
      </section>
    </main>
  );
}
