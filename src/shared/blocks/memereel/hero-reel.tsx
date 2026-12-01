'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { mediaHold } from '@/shared/blocks/common/lazy-video';

import type { CatalogTemplate } from './catalog';

type HeroReelProps = Readonly<{ clips: CatalogTemplate[] }>;

// The first visible preview can start while the rest of the page hydrates.
// Client navigation and sites that block inline scripts use the effect below.
const startVisiblePreview = `(() => {
  const video = document.currentScript.previousElementSibling;
  if (!(video instanceof HTMLVideoElement) || location.hash || document.hidden
    || matchMedia('(prefers-reduced-motion: reduce)').matches
    || navigator.connection?.saveData) return;
  const start = () => {
    if (!video.isConnected || document.hidden) return;
    const rect = video.getBoundingClientRect();
    if (rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight && !video.getAttribute('src')) {
      video.muted = true;
      video.src = video.dataset.initialPreview;
      void video.play().catch(() => {});
    }
  };
  start();
  if (!video.getAttribute('src')) requestAnimationFrame(start);
})();`;

export function HeroReel({ clips }: HeroReelProps) {
  const t = useTranslations('memeCatalog.hero');
  const isChinese = useLocale() === 'zh';
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const media = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const clip = clips[active] ?? clips[0];
  const next = clips[(active + 1) % clips.length];
  const prefetched = useRef(new Set<string>());

  useEffect(() => {
    const container = media.current;
    if (!container) return;
    function updateVisibility() {
      const bounds = container!.getBoundingClientRect();
      setInView(
        !document.hidden && bounds.bottom > 0 && bounds.top < innerHeight
      );
    }
    function updatePlaybackPreference() {
      setPlaying(!mediaHold());
    }
    updateVisibility();
    updatePlaybackPreference();
    setReady(true);
    const observer = new IntersectionObserver(updateVisibility);
    observer.observe(container);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', updatePlaybackPreference);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', updatePlaybackPreference);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    const player = video.current;
    if (!ready || !player) return;
    if (!inView || !playing) {
      player.pause();
      if (player.getAttribute('src')) {
        player.removeAttribute('src');
        player.load();
      }
      return;
    }
    if (player.getAttribute('src') !== clip.heroVideo)
      player.src = clip.heroVideo;
    if (player.paused) void player.play().catch(() => {});
  }, [ready, inView, playing, clip.heroVideo]);

  function prefetchNext() {
    if (!next || next.id === clip.id || mediaHold()) return;
    const href = next.posterLarge;
    if (prefetched.current.has(href)) return;
    prefetched.current.add(href);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    document.head.appendChild(link);
  }

  function advance(step: number) {
    setActive((previous) => (previous + step + clips.length) % clips.length);
  }

  function togglePlayback() {
    const player = video.current;
    if (!playing && player) {
      player.muted = true;
      if (player.getAttribute('src') !== clip.heroVideo)
        player.src = clip.heroVideo;
      void player.play().catch(() => {});
    }
    setPlaying(!playing);
  }

  return (
    <>
      <div
        ref={media}
        className="meme-hero-media"
        aria-hidden="true"
        style={{ backgroundImage: `url("${clip.posterLarge}")` }}
      >
        <video
          ref={video}
          data-initial-preview={clips[0].heroVideo}
          poster={clip.posterLarge}
          muted
          playsInline
          preload="none"
          suppressHydrationWarning
          onPlaying={prefetchNext}
          onEnded={() => advance(1)}
          onError={() => setPlaying(false)}
        />
        <script dangerouslySetInnerHTML={{ __html: startVisiblePreview }} />
      </div>
      <div className="meme-hero-reel">
        <div className="meme-filmstrip">
          {clips.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className="meme-film-frame"
              aria-pressed={index === active}
              aria-label={t('select', { name: item.name[isChinese ? 1 : 0] })}
              onClick={() => setActive(index)}
            >
              <img
                src={item.poster}
                alt=""
                width={120}
                height={80}
                decoding="async"
              />
            </button>
          ))}
        </div>
        <div className="meme-reel-controls">
          <span>
            <i />
            {clip.trend ? t('trendClip') : t('demoClip')} ·{' '}
            {clip.name[isChinese ? 1 : 0]}
          </span>
          <div>
            <button
              type="button"
              aria-label={t('previous')}
              onClick={() => advance(-1)}
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              aria-label={t(playing ? 'pause' : 'play')}
              onClick={togglePlayback}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button
              type="button"
              aria-label={t('next')}
              onClick={() => advance(1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
