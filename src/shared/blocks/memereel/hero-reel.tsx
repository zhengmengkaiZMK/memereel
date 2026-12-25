'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { LazyVideo, mediaHold } from '@/shared/blocks/common/lazy-video';
import {
  claimPreviewSound,
  PreviewSoundButton,
  releasePreviewSound,
} from '@/shared/blocks/common/preview-sound';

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
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [frameReady, setFrameReady] = useState(false);
  const media = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const soundId = useId();
  const clip = clips[active] ?? clips[0];
  const next = clips[(active + 1) % clips.length];
  const prefetched = useRef(new Set<string>());
  const mediaSrc = clip.heroVideo;

  useEffect(() => () => releasePreviewSound(soundId), [soundId]);

  useEffect(() => {
    setFrameReady(false);
  }, [mediaSrc]);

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
      if (!inView && !muted) {
        releasePreviewSound(soundId);
        player.muted = true;
        setMuted(true);
      }
      // Keep buffered video frames when paused or scrolled briefly off-screen
      // so resuming or scrolling back to the hero plays immediately without
      // re-downloading the MP4. Only abort if nothing has decoded yet.
      if (player.getAttribute('src') && player.readyState < 2) {
        player.removeAttribute('src');
        player.load();
      }
      return;
    }
    if (player.getAttribute('src') !== mediaSrc) player.src = mediaSrc;
    if (player.paused) void player.play().catch(() => {});
  }, [ready, inView, playing, mediaSrc, muted, soundId]);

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

  function muteHero() {
    releasePreviewSound(soundId);
    if (video.current) video.current.muted = true;
    setMuted(true);
  }

  function advance(step: number) {
    muteHero();
    setActive((previous) => (previous + step + clips.length) % clips.length);
  }

  function toggleSound() {
    if (!muted) {
      muteHero();
      return;
    }
    const player = video.current;
    if (!player) return;
    claimPreviewSound(soundId, muteHero);
    player.muted = false;
    player.defaultMuted = false;
    if (player.volume === 0) player.volume = 1;
    if (player.getAttribute('src') !== mediaSrc) player.src = mediaSrc;
    setMuted(false);
    setPlaying(true);
    void player.play().catch((error) => {
      if (
        error?.name !== 'AbortError' &&
        player.getAttribute('src') === mediaSrc
      )
        muteHero();
    });
  }

  function togglePlayback() {
    const player = video.current;
    if (!playing && player) {
      player.muted = muted;
      if (player.getAttribute('src') !== mediaSrc) player.src = mediaSrc;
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
        {!frameReady && (
          <img
            className="meme-hero-poster"
            src={clip.posterLarge}
            alt=""
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        )}
        <video
          ref={video}
          data-initial-preview={clips[0].heroVideo}
          poster={clip.posterLarge}
          muted={muted}
          playsInline
          preload="none"
          suppressHydrationWarning
          onPlaying={() => {
            setFrameReady(true);
            prefetchNext();
          }}
          onEnded={() => advance(1)}
          onError={() => {
            if (!muted) muteHero();
            else setPlaying(false);
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: startVisiblePreview }} />
      </div>
      <div className="meme-hero-sound">
        <PreviewSoundButton muted={muted} onToggle={toggleSound} />
      </div>
      <div className="meme-hero-reel">
        <div className="meme-filmstrip">
          {clips.map((item, index) => (
            <div className="meme-film-frame" key={item.id}>
              <LazyVideo
                src={item.heroVideo}
                poster={item.poster}
                quality="card"
                sound
                onDemand
              />
              <button
                type="button"
                className="meme-film-select"
                aria-pressed={index === active}
                aria-label={t('select', { name: item.name })}
                onClick={() => {
                  muteHero();
                  setActive(index);
                }}
              />
            </div>
          ))}
        </div>
        <div className="meme-reel-controls">
          <span>
            <i />
            {clip.trend ? t('trendClip') : t('demoClip')} ·{' '}
            {clip.name}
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
