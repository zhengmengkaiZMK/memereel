'use client';

import { useId, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { LazyVideo } from '@/shared/blocks/common/lazy-video';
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
        {featured.map(({ id, poster, name, video }) => (
          <div className="meme-generation-card" key={id}>
            <span className="meme-generation-thumb">
              <LazyVideo
                src={video}
                poster={poster}
                quality="card"
                sound
                onDemand
              />
              {selected.id === id && (
                <span className="meme-generation-check">
                  <Check size={14} aria-hidden="true" />
                </span>
              )}
            </span>
            <button
              className="meme-generation-template-name"
              type="button"
              disabled={busy}
              aria-pressed={selected.id === id}
              onClick={() => selectTemplate(id)}
            >
              {name[zh ? 1 : 0]}
            </button>
          </div>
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
