'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

import type { CatalogTemplate, TemplateId } from './catalog';

const HomeGenerator = dynamic(
  () => import('./home-generator').then((module) => module.HomeGenerator),
  { ssr: false }
);

export function HomeGeneratorSlot({
  templates,
  featuredIds,
  featuredLabel,
  loading,
}: Readonly<{
  templates: CatalogTemplate[];
  featuredIds: TemplateId[];
  featuredLabel: string;
  loading: string;
}>) {
  const container = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldLoad(true);
        observer.disconnect();
      },
      { rootMargin: '280px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="meme-generator-slot">
      {shouldLoad ? (
        <HomeGenerator
          templates={templates}
          featuredIds={featuredIds}
          featuredLabel={featuredLabel}
        />
      ) : (
        <p className="meme-empty">{loading}</p>
      )}
    </div>
  );
}
