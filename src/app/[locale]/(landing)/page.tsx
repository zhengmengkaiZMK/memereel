import { ArrowRight, Clapperboard, LayoutGrid } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import {
  featuredTemplateIds,
  featuredTemplatePoster,
  HOME_EDITORIAL_SETTING,
  HOME_HERO_SETTING,
  parseHeroTemplateIds,
  parseTemplateIds,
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
import { getAllConfigs } from '@/shared/models/config';

export const generateMetadata = getMetadata({
  metadataKey: 'site.home.metadata',
  canonicalUrl: '/',
  imageUrl: featuredTemplatePoster,
});

type HomePageProps = Readonly<{ params: Promise<{ locale: string }> }>;

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, copy, catalog, configs] = await Promise.all([
    getTranslations('site.home'),
    getTranslations('memeCatalog'),
    loadCatalog(locale),
    getAllConfigs(true),
  ]);
  const heroSelection = parseHeroTemplateIds(configs[HOME_HERO_SETTING]);
  const featured = (heroSelection.length ? heroSelection : featuredTemplateIds)
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item) => item !== undefined);
  // The Shake It Off Dance series page is a permanent Editor's pick that
  // leads the row; admin-curated picks follow without duplicates.
  const curatedPicks = parseTemplateIds(configs[HOME_EDITORIAL_SETTING])
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item) => item !== undefined);
  const shakeItOff = catalog.find(({ id }) => id === 'shake-it-off-dance');
  const editorialPicks = shakeItOff
    ? [shakeItOff, ...curatedPicks.filter((item) => item.id !== shakeItOff.id)]
    : curatedPicks;
  const quickPickIds = catalog.slice(0, 6).map(({ id }) => id);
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
        <HeroReel clips={featured} />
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
      {editorialPicks.length > 0 && (
        <section
          className="meme-wrap meme-section"
          aria-labelledby="editorial-picks"
        >
          <div className="meme-section-heading meme-section-heading-row">
            <div>
              <h2 id="editorial-picks">{copy('editorial.title')}</h2>
              <p>{copy('editorial.description')}</p>
            </div>
            <Link className="meme-text-link" href="/trends">
              {copy('editorial.all')} <ArrowRight size={17} />
            </Link>
          </div>
          <TemplateGrid templates={editorialPicks} editorial />
        </section>
      )}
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
          featuredLabel={copy('generator.featured')}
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
