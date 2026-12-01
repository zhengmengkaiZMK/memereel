'use client';

import { useId, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { TemplateGenerator } from '@/shared/blocks/reference-studio/generator';

import type { CatalogTemplate, TemplateId } from './catalog';

type HomeGeneratorProps = Readonly<{
  templates: CatalogTemplate[];
  featuredIds: TemplateId[];
  featuredLabel: string;
}>;

export function HomeGenerator({
  templates,
  featuredIds,
  featuredLabel,
}: HomeGeneratorProps) {
  const t = useTranslations('memeCatalog.generator');
  const zh = useLocale() === 'zh';
  const params = useSearchParams();
  const pickerId = useId();
  const quickPickId = useId();
  const [busy, setBusy] = useState(false);
  const selected =
    templates.find(({ id }) => id === params.get('template')) ?? templates[0];

  const featured = featuredIds.flatMap((id) => {
    const template = templates.find((item) => item.id === id);
    return template ? [template] : [];
  });

  function selectTemplate(id: string) {
    const url = new URL(window.location.href);
    url.searchParams.set('template', id);
    window.history.replaceState(null, '', url.href);
  }

  return (
    <div className="meme-generation">
      <div className="meme-generation-picker">
        <h3 id={quickPickId}>{featuredLabel}</h3>
        <div className="meme-generation-field">
          <label htmlFor={pickerId}>{t('pick')}</label>
          <select
            id={pickerId}
            className="meme-select"
            value={selected.id}
            disabled={busy}
            onChange={(event) => selectTemplate(event.target.value)}
          >
            {templates.map(({ id, name }) => (
              <option key={id} value={id}>
                {name[zh ? 1 : 0]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div
        className="meme-generation-featured"
        role="group"
        aria-labelledby={quickPickId}
      >
        {featured.map(({ id, poster, name }) => (
          <button
            type="button"
            disabled={busy}
            aria-pressed={selected.id === id}
            key={id}
            onClick={() => selectTemplate(id)}
          >
            <span className="meme-generation-thumb">
              <img
                src={poster}
                alt=""
                width={160}
                height={100}
                loading="lazy"
                decoding="async"
              />
              {selected.id === id && (
                <span className="meme-generation-check">
                  <Check size={14} aria-hidden="true" />
                </span>
              )}
            </span>
            <span className="meme-generation-template-name">
              {name[zh ? 1 : 0]}
            </span>
          </button>
        ))}
      </div>
      <TemplateGenerator
        key={selected.id}
        template={selected.generator}
        onOpenChange={() => {}}
        onBusyChange={setBusy}
        open
        embedded
        preferReference
      />
    </div>
  );
}
