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
import { getLanguageAlternates, getMetadata } from '@/shared/lib/seo';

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
  const name = template.name[locale === 'zh' ? 1 : 0];
  return { catalog, template, name };
}

export async function generateMetadata({ params }: RouteProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const { template, name } = await getTemplate(locale, slug);
  const t = await getTranslations('memeCatalog.detail');
  return getMetadata({
    title: t('metaTitle', { name }),
    description: getTemplateDetail(template.id, locale).summary,
    canonicalUrl: templatePath(template.id),
    imageUrl: template.posterLarge,
  })({ params });
}

export default async function TemplatePage({ params }: RouteProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [{ catalog, template, name }, t, format] = await Promise.all([
    getTemplate(locale, slug),
    getTranslations('memeCatalog'),
    getFormatter(),
  ]);
  const languageIndex = locale === 'zh' ? 1 : 0;
  const copy = getTemplateDetail(template.id, locale);
  const contextSource = contextSources[template.id];
  const related = relatedTemplateIds[template.id]
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item) => item !== undefined);
  const url = getLanguageAlternates(templatePath(template.id))[locale];
  const libraryUrl = getLanguageAlternates('/templates')[locale];
  const title = t('detail.title', { name });
  const image = new URL(template.posterLarge, envConfigs.app_url).href;
  const videoId = `${url}#preview-video`;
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
    ...(template.trend?.videoPublishedAt ? { video: { '@id': videoId } } : {}),
  };
  const videos = template.trend?.videoPublishedAt
    ? [
        {
          '@type': 'VideoObject',
          '@id': videoId,
          name: title,
          description: copy.summary,
          thumbnailUrl: [image],
          uploadDate: template.trend.videoPublishedAt,
          contentUrl: new URL(template.video, envConfigs.app_url).href,
          ...(template.duration ? { duration: `PT${template.duration}S` } : {}),
        },
      ]
    : [];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [page, breadcrumbs, ...videos],
  };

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
        <h1>{title}</h1>
        <p>{copy.summary}</p>
      </header>

      <TemplateStudio template={template.generator} />

      <div className="meme-detail-guide">
        <aside className="meme-detail-sidebar">
          <nav aria-label={t('detail.contents')}>
            <h2>{t('detail.contents')}</h2>
            <a href="#template-overview">{t('detail.navOverview')}</a>
            <a href="#template-how">{t('detail.navHow')}</a>
            <a href="#template-ideas">{t('detail.ideas')}</a>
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
                <dd>{template.generator.slots}</dd>
              </div>
            </dl>
            <h3>{t('detail.beats')}</h3>
            <ol className="meme-detail-beats" role="list">
              {copy.beats.map(({ title, description }) => (
                <li key={title}>
                  <strong>{title}</strong>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
            <h3>{t('detail.context')}</h3>
            <p>{copy.context}</p>
            {contextSource && (
              <a
                className="meme-text-link"
                href={contextSource.url}
                target="_blank"
                rel="noreferrer"
              >
                {contextSource.name[languageIndex]}{' '}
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
                <h3>{t('detail.uploadStep')}</h3>
                <p>{copy.photo}</p>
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
                <p>{copy.review}</p>
              </li>
            </ol>
          </section>
          <section aria-labelledby="template-ideas">
            <h2 id="template-ideas">{t('detail.ideas')}</h2>
            <p>{copy.idea}</p>
          </section>
          <section aria-labelledby="template-faq">
            <h2 id="template-faq">{t('detail.faq', { name })}</h2>
            <div className="meme-detail-faq">
              {copy.faq.map(({ question, answer }) => (
                <details key={question}>
                  <summary>
                    {question}
                    <ChevronDown size={17} aria-hidden="true" />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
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
                      <span>{item.name[languageIndex]}</span>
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
