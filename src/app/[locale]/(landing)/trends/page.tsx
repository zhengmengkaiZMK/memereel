import { getTranslations, setRequestLocale } from 'next-intl/server';

import {
  HOME_EDITORIAL_SETTING,
  resolveEditorialPicks,
} from '@/shared/blocks/memereel/catalog';
import { loadCatalog } from '@/shared/blocks/memereel/catalog-data';
import { getAllConfigs } from '@/shared/models/config';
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
  const [t, catalog, configs] = await Promise.all([
    getTranslations('memeCatalog.trends'),
    loadCatalog(locale),
    getAllConfigs(true),
  ]);
  // Same curated selection as the homepage row; before anything is picked in
  // the admin, fall back to the first catalog entries.
  const picks = resolveEditorialPicks(catalog, configs[HOME_EDITORIAL_SETTING]);
  const templates = picks.length ? picks : catalog.slice(0, 9);

  return (
    <main className="meme-wrap">
      <div className="meme-intro">
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
      </div>
      <section className="meme-section" aria-labelledby="editorial-picks">
        <div className="meme-section-heading">
          <h2 id="editorial-picks">{t('picksTitle')}</h2>
          <p>{t('picksDescription')}</p>
        </div>
        <TemplateGrid templates={templates} editorial />
      </section>
    </main>
  );
}
