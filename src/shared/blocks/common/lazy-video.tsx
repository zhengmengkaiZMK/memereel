'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type Ref,
} from 'react';
import { flushSync } from 'react-dom';

import {
  claimPreviewSound,
  PreviewSoundButton,
  releasePreviewSound,
} from './preview-sound';

const MOBILE_MAX_PX = 767;
const CARD_START_TIMEOUT_MS = 9_000;

type Player = {
  id: string;
  priority: boolean;
  card: boolean;
  onDemand: boolean;
  intersecting: boolean;
  finished: boolean;
  failed: boolean;
  lastTurn: number;
  timer?: ReturnType<typeof setTimeout>;
  visible: boolean;
  forced: boolean;
  forcedAt: number;
  attached: boolean;
  allowed: boolean;
  dist: number;
  el: () => HTMLVideoElement | null;
  setAttached: (next: boolean) => void;
};

const players = new Map<string, Player>();
let listening = false;
let scheduled = false;
let cardTurn = 0;

type NetInfo = {
  saveData?: boolean;
  addEventListener?: (type: string, cb: () => void) => void;
};

function connection(): NetInfo | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { connection?: NetInfo }).connection;
}

/** Reduced motion and Save-Data stay on the poster until a tap. */
export function mediaHold(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return true;
  return connection()?.saveData === true;
}

function playbackLimit(): number {
  if (typeof window === 'undefined') return 1;
  return window.matchMedia(`(max-width: ${MOBILE_MAX_PX}px)`).matches ? 1 : 2;
}

function refreshGeometry() {
  if (typeof window === 'undefined') return;
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  for (const player of players.values()) {
    const el = player.el();
    if (!el || !el.isConnected) {
      player.visible = false;
      player.dist = Number.POSITIVE_INFINITY;
      continue;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      player.visible = false;
      player.dist = Number.POSITIVE_INFINITY;
      continue;
    }
    player.visible =
      player.intersecting &&
      rect.bottom > 0 &&
      rect.top < vh &&
      rect.right > 0 &&
      rect.left < vw;
    player.dist = Math.abs(rect.top + rect.height / 2 - vh / 2);
  }
}

function reconcile() {
  refreshGeometry();
  const hold = mediaHold();
  const limit = playbackLimit();
  const list = [...players.values()].filter(
    (player) => player.el()?.isConnected
  );
  const eligible = list.filter(
    (player) =>
      !document.hidden &&
      player.visible &&
      !player.failed &&
      (player.forced || (!hold && !player.onDemand))
  );
  eligible.sort((a, b) => {
    if (a.forced !== b.forced) return a.forced ? -1 : 1;
    if (a.forced && b.forced) return b.forcedAt - a.forcedAt;
    if (a.priority !== b.priority) return a.priority ? -1 : 1;
    if (a.card && b.card) {
      // Finish each assigned clip before giving the slot to the least recently shown card.
      const aPlaying = a.attached && !a.finished;
      const bPlaying = b.attached && !b.finished;
      if (aPlaying !== bPlaying) return aPlaying ? -1 : 1;
      if (a.lastTurn !== b.lastTurn) return a.lastTurn - b.lastTurn;
    }
    return a.dist - b.dist;
  });
  const chosen = new Set(eligible.slice(0, limit).map((player) => player.id));
  for (const player of list) {
    const on = chosen.has(player.id);
    player.allowed = on;
    if (player.attached !== on) {
      player.attached = on;
      player.finished = false;
      player.setAttached(on);
      if (on && player.card) watchCardStart(player);
      else clearTimeout(player.timer);
    }
  }
}

function watchCardStart(player: Player) {
  clearTimeout(player.timer);
  player.timer = setTimeout(
    () => finishCardTurn(player),
    CARD_START_TIMEOUT_MS
  );
}

function finishCardTurn(player: Player, failed = false) {
  if (!player.card || !player.attached) return;
  clearTimeout(player.timer);
  player.lastTurn = ++cardTurn;
  player.finished = true;
  player.failed = failed;
  player.forced = false;
  reconcile();

  if (player.attached) {
    player.finished = false;
    // With no waiting card, replay the current clip without reloading it.
    const el = player.el();
    if (el?.ended) void el.play().catch(() => {});
    watchCardStart(player);
  }
}

function scheduleReconcile() {
  if (scheduled || typeof window === 'undefined') return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    reconcile();
  });
}

function ensureListeners() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  window.addEventListener('scroll', scheduleReconcile, {
    passive: true,
    capture: true,
  });
  window.addEventListener('resize', scheduleReconcile);
  document.addEventListener('visibilitychange', scheduleReconcile);
  window
    .matchMedia(`(max-width: ${MOBILE_MAX_PX}px)`)
    .addEventListener('change', scheduleReconcile);
  window
    .matchMedia('(prefers-reduced-motion: reduce)')
    .addEventListener('change', scheduleReconcile);
  connection()?.addEventListener?.('change', scheduleReconcile);
}

function release(el: HTMLVideoElement | null) {
  if (!el) return;
  el.pause();
  if (!el.getAttribute('src') && !el.currentSrc) return;
  el.removeAttribute('src');
  // Empty the media element so an in-flight mp4 does not finish downloading.
  el.load();
}

export type LazyVideoHandle = {
  /** Run inside a click/key handler so unmuted playback keeps the user gesture. */
  playFromGesture: (opts?: { muted?: boolean }) => void;
  element: HTMLVideoElement | null;
};

/**
 * Grid-card sibling of a canonical preview.
 * `/templates/foo.mp4` stays the generator source and the VideoObject
 * contentUrl. Cards play `/templates/foo-card.mp4` (shorter GOP, lower bitrate).
 * Remote and non-template URLs are returned unchanged.
 */
export function cardPreviewSrc(src: string): string {
  const queryAt = src.indexOf('?');
  const path = queryAt === -1 ? src : src.slice(0, queryAt);
  const query = queryAt === -1 ? '' : src.slice(queryAt);
  if (
    !(path.startsWith('/templates/') || path.startsWith('/media/templates/')) ||
    !path.endsWith('.mp4')
  )
    return src;
  if (path.endsWith('-card.mp4')) return src;
  return `${path.slice(0, -4)}-card.mp4${query}`;
}

type LazyVideoProps = {
  src?: string;
  poster?: string;
  className?: string;
  style?: CSSProperties;
  /** Wins the first playback slot while it is actually in the viewport. */
  priority?: boolean;
  /**
   * Card grid: play the `-card.mp4` sibling and keep the poster on a lazy
   * image until the first frame is actually playing. Falls back to `src`.
   */
  quality?: 'full' | 'card';
  /** Poster frame only. Never assigns src. Used for sample thumbnails. */
  posterOnly?: boolean;
  /** Visible control for opt-in audio. Place outside links and buttons. */
  sound?: boolean;
  /**
   * Attempt unmuted autoplay once mounted (e.g. a detail page's template
   * preview). Browsers that block audible autoplay fall back to muted via
   * the existing play-rejection path. Reduced motion / Save-Data stay muted.
   */
  startUnmuted?: boolean;
  /** Keep selection thumbnails on their covers until explicitly played. */
  onDemand?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  ariaLabel?: string;
  ref?: Ref<LazyVideoHandle>;
};

function PosterVideo({
  poster,
  className,
  style,
}: Pick<LazyVideoProps, 'poster' | 'className' | 'style'>) {
  return (
    <video
      className={className}
      poster={poster}
      muted
      playsInline
      preload="none"
      style={style}
      aria-hidden="true"
    />
  );
}

const ActiveLazyVideo = forwardRef<
  LazyVideoHandle,
  Omit<LazyVideoProps, 'posterOnly' | 'ref'>
>(function ActiveLazyVideo(
  {
    src,
    poster,
    className,
    style,
    priority = false,
    quality = 'full',
    sound = false,
    startUnmuted = false,
    onDemand = false,
    muted: mutedProp,
    loop = true,
    controls = false,
    ariaLabel,
  },
  forwarded
) {
  const id = useId();
  const ref = useRef<HTMLVideoElement | null>(null);
  const mounted = useRef(true);
  const [attached, setAttached] = useState(false);
  const [mutedState, setMutedState] = useState(mutedProp ?? true);
  const [useCanonical, setUseCanonical] = useState(false);
  const [frameReady, setFrameReady] = useState(false);
  const muted = mutedProp ?? mutedState;
  const card = quality === 'card';
  const mediaSrc =
    src && card && !useCanonical && muted ? cardPreviewSrc(src) : src;
  const mutedRef = useRef(muted);
  const wasAttached = useRef(false);
  mutedRef.current = muted;

  function mutePreview() {
    releasePreviewSound(id);
    mutedRef.current = true;
    if (mutedProp === undefined) setMutedState(true);
    if (ref.current) ref.current.muted = true;
    const player = players.get(id);
    if (player) player.forced = false;
    scheduleReconcile();
  }

  const bind = (node: HTMLVideoElement | null) => {
    ref.current = node;
    if (!node) return;
    node.muted = mutedRef.current;
    node.defaultMuted = mutedRef.current;
    node.playsInline = true;
    node.setAttribute('playsinline', '');
    node.setAttribute('webkit-playsinline', 'true');
  };

  const playFromGesture = (opts?: { muted?: boolean }) => {
    const nextMuted = opts?.muted ?? mutedRef.current;
    const player = players.get(id);
    if (player) {
      player.forced = true;
      player.forcedAt = performance.now();
      player.intersecting = true;
      player.visible = true;
      player.allowed = true;
      player.attached = true;
      player.failed = false;
      if (card) watchCardStart(player);
    }
    if (sound && !nextMuted) claimPreviewSound(id, mutePreview);
    mutedRef.current = nextMuted;
    flushSync(() => {
      if (mutedProp === undefined) setMutedState(nextMuted);
      setAttached(true);
    });
    const el = ref.current;
    const nextSrc =
      src && card && nextMuted && !useCanonical ? cardPreviewSrc(src) : src;
    if (!el || !nextSrc) return;
    el.muted = nextMuted;
    el.defaultMuted = nextMuted;
    if (!nextMuted && el.volume === 0) el.volume = 1;
    if (el.getAttribute('src') !== nextSrc) el.src = nextSrc;
    const attempt = el.play();
    if (attempt) {
      attempt.catch((error) => {
        if (
          error?.name === 'AbortError' ||
          el.getAttribute('src') !== nextSrc ||
          mutedRef.current !== nextMuted
        )
          return;
        if (sound) mutePreview();
        el.muted = true;
        el.defaultMuted = true;
        mutedRef.current = true;
        if (mutedProp === undefined) setMutedState(true);
        void el.play().catch(() => {});
      });
    }
    reconcile();
  };

  useEffect(() => {
    setUseCanonical(false);
    setFrameReady(false);
  }, [src]);

  useEffect(() => {
    if (!attached) setFrameReady(false);
  }, [attached]);

  useImperativeHandle(forwarded, () => ({
    playFromGesture,
    get element() {
      return ref.current;
    },
  }));

  useLayoutEffect(() => {
    mounted.current = true;
    const player: Player = {
      id,
      priority,
      card,
      onDemand,
      intersecting: false,
      finished: false,
      failed: false,
      lastTurn: 0,
      visible: false,
      forced: false,
      forcedAt: 0,
      attached: false,
      allowed: false,
      dist: Number.POSITIVE_INFINITY,
      el: () => ref.current,
      setAttached: (next) => {
        if (!mounted.current) return;
        if (!next && sound && !mutedRef.current) mutePreview();
        setAttached(next);
      },
    };
    players.set(id, player);
    ensureListeners();
    // Opt-in audible start: flip to unmuted after mount (keeps SSR/hydration
    // consistent) so the playback effect attempts sound. If the browser
    // blocks audible autoplay the play() rejection mutes and retries.
    if (startUnmuted && mutedProp === undefined && !mediaHold()) {
      mutedRef.current = false;
      setMutedState(false);
    }
    const el = ref.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        player.intersecting =
          entry.isIntersecting && (!card || entry.intersectionRatio >= 0.06);
        scheduleReconcile();
      },
      { threshold: card ? [0, 0.06] : 0 }
    );
    const resize = new ResizeObserver(() => scheduleReconcile());
    if (el) {
      observer.observe(el);
      resize.observe(el);
    }
    reconcile();
    return () => {
      mounted.current = false;
      observer.disconnect();
      resize.disconnect();
      clearTimeout(player.timer);
      players.delete(id);
      releasePreviewSound(id);
      release(ref.current);
      queueMicrotask(reconcile);
    };
  }, [id, priority, card, onDemand, sound, startUnmuted, src]);

  useEffect(() => {
    const el = ref.current;
    const player = players.get(id);
    if (!el || !player) return;
    if (!attached || !mediaSrc) {
      if (wasAttached.current) release(el);
      wasAttached.current = false;
      return;
    }
    wasAttached.current = true;
    el.muted = mutedRef.current;
    el.defaultMuted = mutedRef.current;
    el.autoplay = true;
    if (!player.allowed) {
      el.pause();
      return;
    }
    if (!el.paused && el.readyState >= 2 && el.getAttribute('src') === mediaSrc)
      return;
    const attempt = el.play();
    if (attempt) {
      attempt.catch((error) => {
        if (error?.name === 'AbortError' || el.getAttribute('src') !== mediaSrc)
          return;
        el.muted = true;
        el.defaultMuted = true;
        void el.play().catch(() => {});
      });
    }
  }, [attached, mediaSrc, id]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = muted;
    el.defaultMuted = muted;
  }, [muted]);

  const onVideoClick = (event: MouseEvent<HTMLVideoElement>) => {
    if (!mediaHold() || onDemand) return;
    if (event.currentTarget.closest('button, a')) return;
    playFromGesture({ muted: true });
  };

  const active = attached && !!mediaSrc;
  const showStill = card && !!poster && (!active || !frameReady);
  const onMediaError = () => {
    const player = players.get(id);
    if (
      !card ||
      !player?.attached ||
      !src ||
      ref.current?.getAttribute('src') !== mediaSrc
    )
      return;
    const preview = cardPreviewSrc(src);
    if (muted && !useCanonical && preview !== src) {
      setFrameReady(false);
      setUseCanonical(true);
      watchCardStart(player);
    } else {
      if (sound && !muted) mutePreview();
      finishCardTurn(player, true);
    }
  };
  return (
    <>
      <video
        ref={bind}
        className={className}
        src={active ? mediaSrc : undefined}
        poster={card ? undefined : poster}
        muted={muted}
        loop={loop && (!card || !muted)}
        playsInline
        autoPlay={active}
        controls={controls && active}
        aria-label={ariaLabel}
        aria-hidden={card || undefined}
        preload={active && priority ? 'auto' : 'none'}
        style={style}
        onClick={onVideoClick}
        onVolumeChange={(event) => {
          const el = event.currentTarget;
          if (
            !sound ||
            !controls ||
            mutedProp !== undefined ||
            el.muted === mutedRef.current
          )
            return;
          if (el.muted) {
            mutePreview();
          } else {
            claimPreviewSound(id, mutePreview);
            mutedRef.current = false;
            setMutedState(false);
          }
        }}
        onPlaying={() => {
          const player = players.get(id);
          // An initially unmuted player registers itself so a later audible
          // preview elsewhere mutes this one.
          if (sound && !mutedRef.current && mutedProp === undefined)
            claimPreviewSound(id, mutePreview);
          if (!card || !player?.attached) return;
          clearTimeout(player.timer);
          setFrameReady(true);
        }}
        onWaiting={() => {
          const player = players.get(id);
          if (card && player?.attached) watchCardStart(player);
        }}
        onEnded={() => {
          const player = players.get(id);
          if (player) finishCardTurn(player);
        }}
        onError={onMediaError}
      />
      {showStill ? (
        <img
          className={className ? `${className} tv-still` : 'tv-still'}
          src={poster}
          alt=""
          aria-hidden="true"
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'low'}
          style={style}
        />
      ) : null}
      {sound && (
        <PreviewSoundButton
          muted={muted}
          onToggle={() => {
            if (mutedRef.current) playFromGesture({ muted: false });
            else mutePreview();
          }}
        />
      )}
    </>
  );
});

export const LazyVideo = forwardRef<
  LazyVideoHandle,
  Omit<LazyVideoProps, 'ref'>
>(function LazyVideo({ posterOnly, ...props }, ref) {
  if (posterOnly || !props.src)
    return (
      <PosterVideo
        poster={props.poster}
        className={props.className}
        style={props.style}
      />
    );
  return <ActiveLazyVideo {...props} ref={ref} />;
});

export function TemplateCardVideo({
  id,
  src,
  poster,
  colors,
  credit,
  priority = false,
}: {
  id?: string;
  src?: string;
  poster?: string;
  colors: readonly [string, string];
  credit?: string;
  priority?: boolean;
}) {
  const videoSrc = src ?? (id ? `/templates/${id}.mp4` : '');
  const videoPoster =
    poster ?? (id ? `/templates/${id}-poster.jpg` : undefined);
  return (
    <>
      <LazyVideo
        className="tv-video"
        src={videoSrc}
        poster={videoPoster}
        priority={priority}
        quality="card"
        sound
        style={{
          background: `linear-gradient(165deg, ${colors[0]}, ${colors[1]})`,
        }}
      />
      {credit ? <span className="tv-credit">© {credit}</span> : null}
    </>
  );
}
