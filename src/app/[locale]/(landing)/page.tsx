import { ArrowRight, Clapperboard, LayoutGrid } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import {
  featuredTemplateIds,
  featuredTemplatePoster,
  rankTemplates,
} from '@/shared/blocks/memereel/catalog';
import { loadCatalog } from '@/shared/blocks/memereel/catalog-data';
import { HeroReel } from '@/shared/blocks/memereel/hero-reel';
import { HomeGeneratorSlot } from '@/shared/blocks/memereel/home-generator-slot';
import {
  CreateCallout,
  HowItWorks,
  MemeFaq,
} from '@/shared/blocks/memereel/home-sections';
import { PricingView } from '@/shared/blocks/memereel/pricing-view';
import { TemplateGrid } from '@/shared/blocks/memereel/template-library';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({
  metadataKey: 'site.home.metadata',
  canonicalUrl: '/',
  imageUrl: featuredTemplatePoster,
});

type HomePageProps = Readonly<{ params: Promise<{ locale: string }> }>;

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, copy, catalog] = await Promise.all([
    getTranslations('site.home'),
    getTranslations('memeCatalog'),
    loadCatalog(locale),
  ]);
  const ranked = rankTemplates(catalog, 'latest');
  const now = Date.now();
  const weekly = ranked
    .filter(({ trend }) => {
      if (!trend) return false;
      const age = now - Date.parse(trend.addedAt);
      return age >= 0 && age < 7 * 24 * 60 * 60 * 1000;
    })
    .slice(0, 4);
  const featured = featuredTemplateIds.map(
    (id) => catalog.find((item) => item.id === id)!
  );
  const weeklyIds = new Set(weekly.map(({ id }) => id));
  const quickPickIds = [
    ...weekly,
    ...ranked.filter(({ id }) => !weeklyIds.has(id)),
  ]
    .slice(0, 6)
    .map(({ id }) => id);
  const origin = envConfigs.app_url;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: 'MemeReel',
        url: origin,
        logo: `${origin}/logo.svg`,
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: 'MemeReel',
        url: origin,
        inLanguage: ['en', 'zh'],
        publisher: { '@id': `${origin}/#organization` },
      },
    ],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <section className="meme-wrap meme-hero">
        <HeroReel clips={weekly.length ? weekly.slice(0, 3) : featured} />
        <div className="meme-hero-copy">
          <h1>
            {t('headline')} <em>{t('accent')}</em>
          </h1>
          <p>{t('description')}</p>
          <div className="meme-actions">
            <a className="meme-button" href="#create">
              <Clapperboard size={18} />
              {t('cta')}
            </a>
            <Link className="meme-button meme-button-plain" href="/templates">
              <LayoutGrid size={17} />
              {t('secondary')}
            </Link>
          </div>
        </div>
      </section>
      <section
        className="meme-wrap meme-section"
        aria-labelledby="weekly-trends"
      >
        <div className="meme-section-heading meme-section-heading-row">
          <div>
            <h2 id="weekly-trends">{copy('weekly.title')}</h2>
            <p>
              {copy(
                weekly.length ? 'weekly.description' : 'weekly.demoDescription'
              )}
            </p>
          </div>
          <Link className="meme-text-link" href="/trends">
            {copy('weekly.all')} <ArrowRight size={17} />
          </Link>
        </div>
        <TemplateGrid
          templates={weekly.length ? weekly : catalog.slice(0, 4)}
        />
      </section>
      <HowItWorks />
      <section
        id="create"
        className="meme-wrap meme-section"
        aria-labelledby="generator-heading"
      >
        <div className="meme-section-heading">
          <h2 id="generator-heading">{copy('generator.title')}</h2>
          <p>{copy('generator.description')}</p>
        </div>
        <HomeGeneratorSlot
          templates={catalog}
          featuredIds={quickPickIds}
          featuredLabel={copy(
            weekly.length ? 'generator.trending' : 'generator.featured'
          )}
          loading={copy('generator.loading')}
        />
      </section>
      <section
        className="meme-wrap meme-section"
        aria-labelledby="more-templates"
      >
        <div className="meme-section-heading meme-section-heading-row">
          <div>
            <h2 id="more-templates">{copy('suggested.title')}</h2>
            <p>{copy('suggested.description')}</p>
          </div>
          <Link className="meme-text-link" href="/templates">
            {copy('suggested.all')} <ArrowRight size={17} />
          </Link>
        </div>
        <TemplateGrid templates={catalog.slice(4, 8)} />
      </section>
      <PricingView locale={locale} mode="home" />
      <MemeFaq />
      <CreateCallout />
    </main>
  );
}
