import { notFound } from 'next/navigation';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  ImagePlus,
  Play,
} from 'lucide-react';
import {
  getFormatter,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { templatePath, templateSlugs } from '@/shared/blocks/memereel/catalog';
import { loadCatalog } from '@/shared/blocks/memereel/catalog-data';
import {
  contextSources,
  getTemplateDetail,
  relatedTemplateIds,
} from '@/shared/blocks/memereel/content/detail';
import { TemplateStudio } from '@/shared/blocks/memereel/template-studio';
import { ShakeItOffSeries } from '@/shared/blocks/memereel/series-shake-it-off';
import { HeWannaPayFullPriceSeries } from '@/shared/blocks/memereel/series-he-wanna-pay';
import { ToMeMyXMenSeries } from '@/shared/blocks/memereel/series-to-me-my-x-men';
import { WowYouCanReallyDanceSeries } from '@/shared/blocks/memereel/series-wow-you-can-really-dance';
import { ElfOnTheShelfSeries } from '@/shared/blocks/memereel/series-elf-on-the-shelf';
import { ChickenBananaSeries } from '@/shared/blocks/memereel/series-chicken-banana';
import { TheBoxSeries } from '@/shared/blocks/memereel/series-the-box';
import { SantaGiftAiSeries } from '@/shared/blocks/memereel/series-santa-gift-ai';
import { WaterfallBobSeries } from '@/shared/blocks/memereel/series-waterfall-bob';
import { Gta6IntroSeries } from '@/shared/blocks/memereel/series-gta-6-intro';
import { HeadbopAiSeries } from '@/shared/blocks/memereel/series-headbop-ai';
import { OliviaLaFlaca2Series } from '@/shared/blocks/memereel/series-olivia-la-flaca-2';
import { LoveActuallyDanceSeries } from '@/shared/blocks/memereel/series-love-actually-dance';
import { WeDontDanceSeries } from '@/shared/blocks/memereel/series-we-dont-dance';
import { WhatMakesYouBeautifulSeries } from '@/shared/blocks/memereel/series-what-makes-you-beautiful';
import { PimpwalkEntranceSeries } from '@/shared/blocks/memereel/series-pimpwalk-entrance';
import { localizedSiteUrl, getMetadata } from '@/shared/lib/seo';

type RouteProps = Readonly<{
  params: Promise<{ locale: string; slug: string }>;
}>;

export const dynamicParams = false;

export function generateStaticParams() {
  return templateSlugs.map((slug) => ({ slug }));
}

async function getTemplate(locale: string, slug: string) {
  if (!templateSlugs.includes(slug)) notFound();
  const catalog = await loadCatalog(locale);
  const template = catalog.find(
    ({ id }) => templatePath(id) === `/templates/${slug}`
  );
  if (!template) notFound();
  const name = template.name;
  return { catalog, template, name };
}

export async function generateMetadata({ params }: RouteProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const { template } = await getTemplate(locale, slug);
  const copy = await getTemplateDetail(template.id, locale);
  return getMetadata({
    title: copy.metaTitle,
    description: copy.summary,
    keywords:
      template.id === 'waterfall-bob-haircut'
        ? 'Waterfall Bob Haircut'
        : template.id === 'we-dont-dance'
          ? "We Don't Dance AI"
          : template.id === 'what-makes-you-beautiful'
            ? 'What Makes You Beautiful AI'
            : template.id === 'pimpwalk-entrance'
              ? 'Pimpwalk Entrance'
              : undefined,
    canonicalUrl: templatePath(template.id),
    imageUrl: template.posterLarge,
  })({ params });
}

export default async function TemplatePage({ params }: RouteProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const { catalog, template, name } = await getTemplate(locale, slug);
  // Series pages use dedicated layouts with their own section order —
  // generator first, then showcase, story and FAQ — so search engines see
  // distinct page structures instead of templated copies.
  if (template.id === 'shake-it-off-dance') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <ShakeItOffSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'he-wanna-pay-full-price') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <HeWannaPayFullPriceSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'to-me-my-x-men') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <ToMeMyXMenSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'wow-you-can-really-dance') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <WowYouCanReallyDanceSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'elf-on-the-shelf') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <ElfOnTheShelfSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'chicken-banana') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <ChickenBananaSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'the-box') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <TheBoxSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'santa-gift') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <SantaGiftAiSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'waterfall-bob-haircut') {
    return <WaterfallBobSeries locale={locale} template={template} />;
  }
  if (template.id === 'gta-6-intro') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <Gta6IntroSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'headbop-ai') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <HeadbopAiSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'olivia-la-flaca-2') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <OliviaLaFlaca2Series
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'love-actually-dance') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <LoveActuallyDanceSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'we-dont-dance') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <WeDontDanceSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'what-makes-you-beautiful') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <WhatMakesYouBeautifulSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  if (template.id === 'pimpwalk-entrance') {
    const seriesCopy = await getTemplateDetail(template.id, locale);
    return (
      <PimpwalkEntranceSeries
        locale={locale}
        template={template}
        headline={seriesCopy.headline}
        summary={seriesCopy.summary}
      />
    );
  }
  const [t, format] = await Promise.all([
    getTranslations('memeCatalog'),
    getFormatter(),
  ]);
  const copy = await getTemplateDetail(template.id, locale);
  const contextSource = contextSources[template.id];
  const related = relatedTemplateIds[template.id]
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item) => item !== undefined);
  const url = localizedSiteUrl(templatePath(template.id), locale);
  const libraryUrl = localizedSiteUrl('/templates', locale);
  const title = copy.metaTitle;
  const image = new URL(template.posterLarge, envConfigs.app_url).href;
  const breadcrumbs = {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumbs`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: t('library.title'),
        item: libraryUrl,
      },
      { '@type': 'ListItem', position: 2, name, item: url },
    ],
  };
  const page = {
    '@type': 'WebPage',
    '@id': `${url}#page`,
    url,
    name: title,
    description: copy.summary,
    inLanguage: locale,
    primaryImageOfPage: image,
    breadcrumb: { '@id': breadcrumbs['@id'] },
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [page, breadcrumbs],
  };
  const photoCount = template.generator.slots ?? 1;

  return (
    <main className="meme-wrap meme-detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <nav className="meme-detail-crumbs" aria-label={t('library.title')}>
        <Link href="/templates">{t('library.title')}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">{name}</span>
      </nav>
      <header className="meme-detail-heading">
        <h1>{copy.headline}</h1>
        <p>{copy.summary}</p>
      </header>

      <TemplateStudio template={template.generator} />

      <div className="meme-detail-guide">
        <aside className="meme-detail-sidebar">
          <nav aria-label={t('detail.contents')}>
            <h2>{t('detail.contents')}</h2>
            <a href="#template-overview">{t('detail.navOverview')}</a>
            <a href="#template-guide">{copy.guideTitle}</a>
            <a href="#template-how">{t('detail.navHow')}</a>
            <a href="#template-faq">{t('detail.navFaq')}</a>
            {related.length > 0 && (
              <a href="#template-related">{t('detail.related')}</a>
            )}
          </nav>
          <a className="meme-button" href="#generator">
            <ImagePlus size={17} aria-hidden="true" /> {t('detail.create')}
          </a>
        </aside>
        <article
          className="meme-detail-article"
          aria-label={t('detail.guide', { name })}
        >
          <section aria-labelledby="template-overview">
            <h2 id="template-overview">{t('detail.what', { name })}</h2>
            <p>{copy.scene}</p>
            <p className="meme-editorial-note">{t('detail.previewDisclosure')}</p>
            <dl className="meme-detail-facts">
              <div>
                <dt>{t('detail.aspect')}</dt>
                <dd>{template.generator.aspectRatio}</dd>
              </div>
              {template.duration && (
                <div>
                  <dt>{t('detail.previewLength')}</dt>
                  <dd>
                    {t('detail.duration', { seconds: template.duration })}
                  </dd>
                </div>
              )}
              <div>
                <dt>{t('detail.photoCount')}</dt>
                <dd>{photoCount}</dd>
              </div>
            </dl>
            <h2 id="template-guide">{copy.guideTitle}</h2>
            <p>{copy.guideBody}</p>
            {contextSource && (
              <a
                className="meme-text-link"
                href={contextSource.url}
                target="_blank"
                rel="noreferrer"
              >
                {locale === 'en' || locale === 'zh' ? contextSource.name[locale === 'zh' ? 1 : 0] : t('detail.source', { platform: new URL(contextSource.url).hostname.replace(/^www\./, '') })}{' '}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {template.trend && (
              <p className="meme-detail-source">
                <a
                  className="meme-text-link"
                  href={template.trend.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t('detail.source', { platform: template.trend.platform })}{' '}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                {template.trend.views !== undefined &&
                  ` · ${t('detail.views', { count: template.trend.views })}`}
                {template.trend.checkedAt &&
                  ` · ${t('checked')} ${format.dateTime(new Date(template.trend.checkedAt + 'T00:00:00Z'), { dateStyle: 'medium', timeZone: 'UTC' })}`}
              </p>
            )}
          </section>
          <section aria-labelledby="template-how">
            <h2 id="template-how">{t('detail.how', { name })}</h2>
            <ol className="meme-detail-steps" role="list">
              <li>
                <h3>
                  {photoCount > 1
                    ? t('detail.uploadStepMany', { count: photoCount })
                    : t('detail.uploadStep')}
                </h3>
                <p>
                  {photoCount > 1
                    ? t('detail.photoRequirementsMany', { count: photoCount })
                    : t('detail.photoRequirements')}
                </p>
              </li>
              <li>
                <h3>{t('detail.settingsStep')}</h3>
                <p>
                  {t('detail.settingsAnswer', {
                    aspect: template.generator.aspectRatio ?? '9:16',
                  })}
                </p>
              </li>
              <li>
                <h3>{t('detail.generateStep')}</h3>
                <p>{t('detail.generateAnswer')}</p>
                <p>{t('detail.requirements')}</p>
                <Link className="meme-text-link" href="/pricing#credits">
                  {t('detail.pricingLink')} <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </li>
            </ol>
          </section>
          <section aria-labelledby="template-faq">
            <h2 id="template-faq">{t('detail.faq', { name })}</h2>
            <div className="meme-detail-faq">
              <details>
                <summary>
                  {t('detail.pricing')}
                  <ChevronDown size={17} aria-hidden="true" />
                </summary>
                <p>{t('detail.pricingAnswer')}</p>
                <Link className="meme-text-link" href="/pricing#credits">
                  {t('detail.pricingLink')}{' '}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </details>
            </div>
          </section>
          {related.length > 0 && (
            <section aria-labelledby="template-related">
              <h2 id="template-related">{t('detail.related')}</h2>
              <ul className="meme-detail-related">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link href={templatePath(item.id)} prefetch={false}>
                      <img
                        src={item.poster}
                        alt=""
                        width={65}
                        height={52}
                        loading="lazy"
                        decoding="async"
                      />
                      <span>{item.name}</span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="meme-detail-action">
            <p>{t('detail.next', { name })}</p>
            <a className="meme-button" href="#generator">
              <Play size={16} aria-hidden="true" /> {t('detail.create')}
            </a>
          </div>
        </article>
      </div>
    </main>
  );
}
