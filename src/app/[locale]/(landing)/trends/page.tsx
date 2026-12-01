import { getTranslations, setRequestLocale } from 'next-intl/server';

import { rankTemplates } from '@/shared/blocks/memereel/catalog';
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
  const latest = rankTemplates(catalog, 'latest').slice(0, 9);
  const popular = rankTemplates(catalog, 'popular').slice(0, 9);

  return (
    <main className="meme-wrap">
      <div className="meme-intro">
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
        {(latest.some((item) => !item.trend) ||
          popular.some((item) => !item.trend)) && (
          <p className="meme-editorial-note">{t('demo')}</p>
        )}
      </div>
      <section className="meme-section" aria-labelledby="newest-trends">
        <div className="meme-section-heading">
          <h2 id="newest-trends">{t('latestTitle')}</h2>
          <p>{t('latestDescription')}</p>
        </div>
        <TemplateGrid templates={latest} editorial />
      </section>
      <section className="meme-section" aria-labelledby="popular-trends">
        <div className="meme-section-heading">
          <h2 id="popular-trends">{t('popularTitle')}</h2>
          <p>{t('popularDescription')}</p>
        </div>
        <TemplateGrid templates={popular} editorial />
      </section>
    </main>
  );
}
