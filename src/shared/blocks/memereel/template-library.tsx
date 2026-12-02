'use client';

import { useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';

import { Link } from '@/core/i18n/navigation';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';

import {
  categories,
  rankTemplates,
  templatePath,
  type CatalogTemplate,
} from './catalog';

type TemplateCardProps = Readonly<{
  template: CatalogTemplate;
  editorial?: boolean;
}>;

function TemplateCard({ template, editorial }: TemplateCardProps) {
  const t = useTranslations('memeCatalog');
  const format = useFormatter();
  const zh = useLocale() === 'zh';
  const { name, description, category, trend, id, video, poster, duration } =
    template;
  const title = name[zh ? 1 : 0];
  const date = (value: string) =>
    format.dateTime(new Date(value + 'T00:00:00Z'), {
      dateStyle: 'medium',
      timeZone: 'UTC',
    });

  return (
    <article className="meme-template">
      <div className="meme-template-media">
        <img
          className="meme-template-backdrop"
          src={poster}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
        />
        <LazyVideo src={video} poster={poster} quality="card" sound />
        <Link
          className="meme-template-open"
          href={templatePath(id)}
          aria-label={t('openTemplate', { name: title })}
          prefetch={false}
        >
          <span className="meme-template-label">
            {t(`categories.${category}`)}
          </span>
          {duration ? (
            <span className="meme-template-duration">
              0:{String(duration).padStart(2, '0')}
            </span>
          ) : null}
          <span className="meme-template-play" aria-hidden="true">
            <ArrowUpRight size={19} />
          </span>
        </Link>
      </div>
      <div className="meme-template-body">
        <h3>
          <Link href={templatePath(id)} prefetch={false}>{title}</Link>
        </h3>
        <p>{description}</p>
        {editorial &&
          (trend ? (
            <dl className="meme-trend-meta">
              <div>
                <dt>{t('source')}</dt>
                <dd>
                  <a href={trend.source} target="_blank" rel="noreferrer">
                    {trend.platform} ↗
                  </a>
                </dd>
              </div>
              <div>
                <dt>{t('views')}</dt>
                <dd>
                  {trend.views === undefined
                    ? t('unavailable')
                    : format.number(trend.views)}
                </dd>
              </div>
              <div>
                <dt>{t('added')}</dt>
                <dd>
                  <time dateTime={trend.addedAt}>{date(trend.addedAt)}</time>
                </dd>
              </div>
              {trend.checkedAt && (
                <div>
                  <dt>{t('checked')}</dt>
                  <dd>
                    <time dateTime={trend.checkedAt}>
                      {date(trend.checkedAt)}
                    </time>
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="meme-demo-note">{t('sampleCard')}</p>
          ))}
        <Link
          className="meme-text-link"
          href={templatePath(id)}
          prefetch={false}
          aria-label={t('useNamedTemplate', { name: title })}
        >
          {t('useTemplate')} <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}

export function TemplateGrid({
  templates,
  editorial = false,
}: Readonly<{ templates: CatalogTemplate[]; editorial?: boolean }>) {
  return (
    <div
      className={
        editorial
          ? 'meme-template-grid meme-template-grid-trends'
          : 'meme-template-grid'
      }
    >
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          editorial={editorial}
        />
      ))}
    </div>
  );
}

export function TemplateLibrary({
  templates,
  initialSort,
}: Readonly<{ templates: CatalogTemplate[]; initialSort: 'catalog' | 'latest' }>) {
  const t = useTranslations('memeCatalog');
  const zh = useLocale() === 'zh';
  const [category, setCategory] = useState<(typeof categories)[number] | 'all'>(
    'all'
  );
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'catalog' | 'latest' | 'popular'>(initialSort);
  const needle = query.trim().toLocaleLowerCase();
  const sorted = sort === 'catalog' ? templates : rankTemplates(templates, sort);
  const matches = sorted.filter(
    (template) =>
      (category === 'all' || template.category === category) &&
      [
        template.name[zh ? 1 : 0],
        template.description,
        t(`categories.${template.category}`),
      ].some((value) => value.toLocaleLowerCase().includes(needle))
  );
  return (
    <>
      <div className="meme-library-tools">
        <label className="meme-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">{t('search')}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('search')}
          />
        </label>
        <div
          className="meme-category-buttons"
          role="group"
          aria-label={t('categoryLabel')}
        >
          {(['all', ...categories] as const).map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
            >
              {t(`categories.${value}`)}
            </button>
          ))}
        </div>
        <select
          className="meme-select"
          aria-label={t('sort')}
          value={sort}
          onChange={(event) => {
            const { value } = event.target;
            if (value === 'catalog' || value === 'latest' || value === 'popular') {
              setSort(value);
            }
          }}
        >
          <option value="catalog">{t('sortLatest')}</option>
          <option value="latest">{t('sortDate')}</option>
          <option value="popular">{t('sortPopular')}</option>
        </select>
      </div>
      <p className="meme-library-count" role="status">
        {t('results', { count: matches.length })}
        {sort === 'latest' && matches.some((template) => !template.trend) && (
          <> · {t('undatedTemplates')}</>
        )}
      </p>
      {matches.length ? (
        <TemplateGrid templates={matches} />
      ) : (
        <p className="meme-empty">{t('empty')}</p>
      )}
    </>
  );
}
