'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Clapperboard, Download, Link2, RotateCcw, Shuffle, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

import { useRouter } from '@/core/i18n/navigation';
import {
  GILLA_ACCENT_SWATCHES,
  GILLA_BG_SWATCHES,
  GILLA_EYE_STYLES,
  GILLA_EYEWEAR,
  GILLA_FACES,
  GILLA_FUR_PRESETS,
  GILLA_HATS,
  GILLA_LIGHTING,
  GILLA_LIPS,
  GILLA_MOUTH_TRAITS,
  GILLA_NECKWEAR,
  GILLA_PATTERNS,
  GILLA_POSES,
  GILLA_RINGS,
  GILLA_STARTER_PRESETS,
  GILLA_WINGS,
  DEFAULT_GILLA_LOOK,
  createRandomGillaLook,
  decodeLookFromParams,
  encodeLookToParams,
  furCodeToHex,
  hexToNearestFurCode,
  type BilingualLabel,
  type GillaExportSize,
  type GillaLookState,
  type GillaPoseCategory,
} from './presets';
import { renderGilla, type GillaBackground } from './renderer';
import { GILLA_UI, GILLA_PAGE, gillaLabel, type GillaLang } from './content';
import { MEME_VIDEO_CREATE_PATH } from '../registry';

type TabId = 'pose' | 'face' | 'fur' | 'hat' | 'extras' | 'background' | 'view';
const TABS: readonly TabId[] = ['pose', 'face', 'fur', 'hat', 'extras', 'background', 'view'];
const EXPORT_SIZES: readonly GillaExportSize[] = [512, 800, 1024, 2048];
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

/** Starter shelves dispatch this with a look patch; the stage listens for it. */
export const GILLA_LOOK_LOAD_EVENT = 'gilla:load-look';

const hexInput = (hex: string) => hex || '#000000';

interface ChipProps<T extends string> {
  label: string;
  value: T;
  options: readonly { id: T; label: BilingualLabel }[];
  onChange: (id: T) => void;
}

function Chips<T extends string>({ label, value, options, onChange, lang }: ChipProps<T> & { lang: GillaLang }) {
  return (
    <div className="gilla-field" role="group" aria-label={label}>
      <div className="gilla-field-head">
        <span className="gilla-field-label">{label}</span>
      </div>
      <div className="gilla-chip-grid">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="gilla-chip"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
          >
            {gillaLabel(option.label, lang)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Swatches({ label, colors, value, onChange }: { label: string; colors: readonly string[]; value: string; onChange: (hex: string) => void }) {
  return (
    <div className="gilla-swatches" role="group" aria-label={label}>
      {colors.map((hex) => (
        <button
          key={hex}
          type="button"
          className="gilla-swatch"
          style={{ background: hex }}
          aria-label={hex}
          aria-pressed={value.toLowerCase() === hex.toLowerCase()}
          onClick={() => onChange(hex)}
        />
      ))}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="gilla-field">
      <div className="gilla-field-head">
        <span className="gilla-field-label">{label}</span>
      </div>
      {children}
    </div>
  );
}

export function GillaStudio({ lang, initial }: { lang: GillaLang; initial: Partial<GillaLookState> }) {
  const t = GILLA_UI[lang];
  const router = useRouter();
  const [look, setLook] = useState<GillaLookState>(() => ({ ...DEFAULT_GILLA_LOOK, ...initial }));
  const [tab, setTab] = useState<TabId>('pose');
  const [poseFilter, setPoseFilter] = useState<'all' | GillaPoseCategory>('all');
  const [size, setSize] = useState<GillaExportSize>(1024);
  const [background, setBackground] = useState<GillaBackground | null>(null);
  const [codeDraft, setCodeDraft] = useState(look.furCode);
  const [hexDraft, setHexDraft] = useState(look.furHex.replace('#', ''));
  const fileRef = useRef<HTMLInputElement>(null);

  // The render loop reads the latest state through refs, never through props.
  const lookRef = useRef(look);
  const backgroundRef = useRef(background);
  lookRef.current = look;
  backgroundRef.current = background;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; turn: number; tilt: number } | null>(null);

  const update = (patch: Partial<GillaLookState>) => setLook((prev) => ({ ...prev, ...patch }));

  /* Starter looks and other page sections load a patch through this event. */
  useEffect(() => {
    const onLoadLook = (event: Event) => {
      const detail = (event as CustomEvent<Partial<GillaLookState>>).detail;
      if (detail) setLook((prev) => ({ ...prev, ...detail }));
    };
    window.addEventListener(GILLA_LOOK_LOAD_EVENT, onLoadLook);
    return () => window.removeEventListener(GILLA_LOOK_LOAD_EVENT, onLoadLook);
  }, []);

  /* Restore a shared look once, then keep the address bar in step with the stage. */
  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    if ([...search.keys()].length === 0) return;
    const decoded = decodeLookFromParams(search);
    if (Object.keys(decoded).length === 0) return;
    setLook((prev) => ({ ...prev, ...decoded }));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const query = encodeLookToParams(look).toString();
      const next = `${window.location.pathname}${query ? `?${query}` : ''}`;
      if (`${window.location.pathname}${window.location.search}` !== next) window.history.replaceState(null, '', next);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [look]);

  useEffect(() => {
    setCodeDraft(look.furCode);
    setHexDraft(look.furHex.replace('#', ''));
  }, [look.furCode, look.furHex]);

  /* One animation loop per state change; it re-renders only when something moved. */
  useEffect(() => {
    const canvas = canvasRef.current;
    const mini = miniRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let last = 0;
    let dirty = true;
    const resize = () => {
      dirty = true;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const tick = (now: number) => {
      frame = window.requestAnimationFrame(tick);
      const current = lookRef.current;
      const animate = current.idleAnimate && !reduced && !document.hidden;
      if (!dirty && !animate) return;
      if (animate && now - last < 33) return;
      last = now;
      dirty = false;
      renderGilla(canvas, current, {
        size: canvas.clientWidth || 520,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        time: now / 1000,
        idle: animate,
        checker: true,
        background: backgroundRef.current,
      });
      if (mini && mini.width > 0) {
        const ctx = mini.getContext('2d');
        if (ctx) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, mini.width, mini.height);
          ctx.drawImage(canvas, 0, 0, mini.width, mini.height);
        }
      }
    };
    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [look, background]);

  useEffect(() => {
    const mini = miniRef.current;
    if (mini) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      mini.width = Math.round(98 * ratio);
      mini.height = Math.round(98 * ratio);
    }
  }, []);

  /* Wheel zoom needs a non-passive listener so the page does not scroll away. */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.06 : 0.94;
      setLook((prev) => ({ ...prev, zoom: Math.round(Math.min(1.65, Math.max(0.8, prev.zoom * factor)) * 100) / 100 }));
    };
    wrap.addEventListener('wheel', onWheel, { passive: false });
    return () => wrap.removeEventListener('wheel', onWheel);
  }, []);

  const poseIndex = Math.max(0, GILLA_POSES.findIndex((pose) => pose.id === look.pose));
  const pose = GILLA_POSES[poseIndex];
  const visiblePoses = useMemo(
    () => GILLA_POSES.filter((item) => poseFilter === 'all' || item.category === poseFilter),
    [poseFilter]
  );

  const stepPose = (direction: -1 | 1) =>
    update({ pose: GILLA_POSES[(poseIndex + direction + GILLA_POSES.length) % GILLA_POSES.length].id });

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, turn: look.turn, tilt: look.tilt };
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (look.lighting === 'flashlight') {
      update({ lightX: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)), lightY: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)) });
    }
    const start = drag.current;
    if (!start) return;
    update({
      turn: Math.round(Math.min(65, Math.max(-65, start.turn + (event.clientX - start.x) * 0.28))),
      tilt: Math.round(Math.min(30, Math.max(-30, start.tilt - (event.clientY - start.y) * 0.22))),
    });
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const download = async () => {
    const canvas = document.createElement('canvas');
    renderGilla(canvas, look, { size, background });
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) {
      toast.error(t.downloadFailed);
      return;
    }
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `gilla-pfp-${look.furCode}-${size}.png`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?${encodeLookToParams(look)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement('textarea');
      area.value = url;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    toast.success(t.linkCopied);
  };

  const makeVideo = () => {
    router.push(MEME_VIDEO_CREATE_PATH);
  };

  const onUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > MAX_UPLOAD_BYTES) {
      toast.error(t.uploadFailed);
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      setBackground({ source: image, width: image.naturalWidth, height: image.naturalHeight });
      update({ transparentBg: false });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      toast.error(t.uploadFailed);
      URL.revokeObjectURL(url);
    };
    image.src = url;
  };

  const setFurHex = (hex: string) => update({ furHex: hex, furCode: hexToNearestFurCode(hex) });
  const onCodeChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 3);
    setCodeDraft(digits);
    const mapped = furCodeToHex(digits);
    if (mapped) update({ furCode: digits, furHex: mapped });
  };
  const onHexChange = (value: string) => {
    const hex = value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
    setHexDraft(hex);
    if (/^[0-9a-fA-F]{6}$/.test(hex)) setFurHex(`#${hex.toLowerCase()}`);
  };

  const tabButton = (id: TabId) => (
    <button
      key={id}
      type="button"
      role="tab"
      id={`gilla-tab-${id}`}
      className="gilla-tab-btn"
      aria-selected={tab === id}
      aria-controls={`gilla-panel-${id}`}
      onClick={() => setTab(id)}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        const offset = event.key === 'ArrowRight' ? 1 : -1;
        setTab(TABS[(TABS.indexOf(tab) + offset + TABS.length) % TABS.length]);
      }}
    >
      {t.tabs[id]}
    </button>
  );

  return (
    <div className="gilla-studio" id="gilla-studio">
      <div className="gilla-stage-col">
        <div className="gilla-stage-top">
          <span className="gilla-stage-hint">{t.dragHint}</span>
          <div className="gilla-toolbar-btns">
            <button type="button" className="gilla-icon-btn" onClick={() => setLook(createRandomGillaLook())} title={t.random}>
              <Shuffle size={15} aria-hidden="true" /> {t.random}
            </button>
            <button type="button" className="gilla-icon-btn" onClick={() => update({ turn: 8, tilt: -4, zoom: 1 })} title={t.resetCamera}>
              <RotateCcw size={15} aria-hidden="true" /> {t.resetCamera}
            </button>
          </div>
        </div>

        <div
          ref={wrapRef}
          className="gilla-canvas-wrap"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <canvas ref={canvasRef} aria-label={lang === 'zh' ? `Gilla 头像预览：${pose.label.zh}` : `Gilla PFP preview: ${pose.label.en}`} />
          <div className="gilla-mini-preview">
            <canvas ref={miniRef} aria-hidden="true" />
            <span>
              {t.smallPreview}
              <strong>{t.smallPreviewNote}</strong>
            </span>
          </div>
          <div className="gilla-pose-stepper">
            <button type="button" onClick={() => stepPose(-1)} aria-label={lang === 'zh' ? '上一个姿势' : 'Previous pose'}>
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span>{gillaLabel(pose.label, lang)}</span>
            <button type="button" onClick={() => stepPose(1)} aria-label={lang === 'zh' ? '下一个姿势' : 'Next pose'}>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="gilla-export-box">
          <div className="gilla-size-row">
            <span>
              {t.exportSize} · {size} px
            </span>
            <div className="gilla-size-pills" role="group" aria-label={t.exportSize}>
              {EXPORT_SIZES.map((option) => (
                <button key={option} type="button" aria-pressed={size === option} onClick={() => setSize(option)}>
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="gilla-export-actions">
            <button type="button" className="meme-button" onClick={download}>
              <Download size={16} aria-hidden="true" /> {t.download}
            </button>
            <button type="button" className="meme-button meme-button-plain" onClick={copyLink}>
              <Link2 size={16} aria-hidden="true" /> {t.copyLink}
            </button>
          </div>
          <button type="button" className="meme-button gilla-video-cta-btn" onClick={makeVideo}>
            <Clapperboard size={16} aria-hidden="true" /> {t.makeVideo}
          </button>
          <p className="gilla-field-sub">{t.makeVideoNote}</p>
        </div>
      </div>

      <div className="gilla-controls-col">
        <div className="gilla-tabs" role="tablist" aria-label={lang === 'zh' ? '编辑选项' : 'Editing options'}>
          {TABS.map(tabButton)}
        </div>

        <div className="gilla-panel" role="tabpanel" id={`gilla-panel-${tab}`} aria-labelledby={`gilla-tab-${tab}`}>
          {tab === 'pose' && (
            <>
              <Field label={lang === 'zh' ? '类别' : 'Category'}>
                <div className="gilla-chip-grid">
                  {(['all', 'hands', 'mood', 'action'] as const).map((id) => (
                    <button key={id} type="button" className="gilla-chip" aria-pressed={poseFilter === id} onClick={() => setPoseFilter(id)}>
                      {t.poseFilter[id]}
                    </button>
                  ))}
                </div>
              </Field>
              <Chips
                lang={lang}
                label={t.tabs.pose}
                value={look.pose}
                options={visiblePoses.map((item) => ({ id: item.id, label: item.label }))}
                onChange={(id) => update({ pose: id })}
              />
            </>
          )}

          {tab === 'face' && (
            <>
              <Chips lang={lang} label={t.face} value={look.face} options={GILLA_FACES} onChange={(id) => update({ face: id })} />
              <Chips lang={lang} label={t.mouthTrait} value={look.mouthTrait} options={GILLA_MOUTH_TRAITS} onChange={(id) => update({ mouthTrait: id })} />
              <Chips lang={lang} label={t.eyeStyle} value={look.eyeStyle} options={GILLA_EYE_STYLES} onChange={(id) => update({ eyeStyle: id })} />
              <Field label={t.eyeColor}>
                <div className="gilla-code-inputs">
                  <input type="color" className="gilla-color-picker" aria-label={t.eyeColor} value={hexInput(look.eyeColor)} onChange={(event) => update({ eyeColor: event.target.value })} />
                  <Swatches label={t.eyeColor} colors={GILLA_ACCENT_SWATCHES} value={look.eyeColor} onChange={(eyeColor) => update({ eyeColor })} />
                </div>
              </Field>
            </>
          )}

          {tab === 'fur' && (
            <>
              <div className="gilla-fur-grid" role="group" aria-label={t.tabs.fur}>
                {GILLA_FUR_PRESETS.map((fur) => (
                  <button
                    key={fur.code}
                    type="button"
                    className="gilla-fur-card"
                    aria-pressed={look.furCode === fur.code && look.furHex.toLowerCase() === fur.hex.toLowerCase()}
                    onClick={() => update({ furCode: fur.code, furHex: fur.hex })}
                  >
                    <span className="gilla-fur-dot" style={{ background: fur.hex }} />
                    <span className="gilla-fur-meta">
                      <strong>{gillaLabel(fur.label, lang)}</strong>
                      <small>{fur.code}</small>
                    </span>
                  </button>
                ))}
              </div>
              <div className="gilla-code-inputs">
                <div className="gilla-code-group">
                  <label htmlFor="gilla-code">{t.furCode}</label>
                  <input
                    id="gilla-code"
                    className="gilla-text-input"
                    inputMode="numeric"
                    pattern="[0-9]{3}"
                    maxLength={3}
                    value={codeDraft}
                    onChange={(event) => onCodeChange(event.target.value)}
                  />
                </div>
                <div className="gilla-code-group">
                  <label htmlFor="gilla-hex">{t.furHex}</label>
                  <input
                    id="gilla-hex"
                    className="gilla-text-input gilla-hex-input"
                    spellCheck={false}
                    maxLength={6}
                    value={hexDraft}
                    onChange={(event) => onHexChange(event.target.value)}
                  />
                </div>
                <input type="color" className="gilla-color-picker" aria-label={t.tabs.fur} value={hexInput(look.furHex)} onChange={(event) => setFurHex(event.target.value)} />
              </div>
            </>
          )}

          {tab === 'hat' && (
            <>
              <Chips lang={lang} label={t.tabs.hat} value={look.hat} options={GILLA_HATS} onChange={(id) => update({ hat: id })} />
              <Field label={t.hatColor}>
                <div className="gilla-code-inputs">
                  <input type="color" className="gilla-color-picker" aria-label={t.hatColor} value={hexInput(look.hatColor)} onChange={(event) => update({ hatColor: event.target.value })} />
                  <Swatches label={t.hatColor} colors={GILLA_ACCENT_SWATCHES} value={look.hatColor} onChange={(hatColor) => update({ hatColor })} />
                </div>
              </Field>
            </>
          )}

          {tab === 'extras' && (
            <>
              <Chips lang={lang} label={t.eyewear} value={look.eyewear} options={GILLA_EYEWEAR} onChange={(id) => update({ eyewear: id })} />
              <Chips lang={lang} label={t.neck} value={look.neck} options={GILLA_NECKWEAR} onChange={(id) => update({ neck: id })} />
              <Field label={t.neckColor}>
                <div className="gilla-code-inputs">
                  <input type="color" className="gilla-color-picker" aria-label={t.neckColor} value={hexInput(look.neckColor)} onChange={(event) => update({ neckColor: event.target.value })} />
                  <Swatches label={t.neckColor} colors={GILLA_ACCENT_SWATCHES} value={look.neckColor} onChange={(neckColor) => update({ neckColor })} />
                </div>
              </Field>
              <Chips lang={lang} label={t.lip} value={look.lip} options={GILLA_LIPS} onChange={(id) => update({ lip: id })} />
              {look.lip !== 'none' && (
                <Field label={t.lipColor}>
                  <div className="gilla-code-inputs">
                    <input type="color" className="gilla-color-picker" aria-label={t.lipColor} value={hexInput(look.lipColor)} onChange={(event) => update({ lipColor: event.target.value })} />
                  </div>
                </Field>
              )}
              <Chips lang={lang} label={t.wings} value={look.wings} options={GILLA_WINGS} onChange={(id) => update({ wings: id })} />
            </>
          )}

          {tab === 'background' && (
            <>
              <Chips lang={lang} label={t.pattern} value={look.pattern} options={GILLA_PATTERNS} onChange={(id) => update({ pattern: id })} />
              <Field label={t.bgColor}>
                <div className="gilla-code-inputs">
                  <input type="color" className="gilla-color-picker" aria-label={t.bgColor} value={hexInput(look.bgHex)} onChange={(event) => update({ bgHex: event.target.value })} />
                  <Swatches label={t.bgColor} colors={GILLA_BG_SWATCHES} value={look.bgHex} onChange={(bgHex) => update({ bgHex })} />
                </div>
              </Field>
              <div className="gilla-toggles">
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onUpload} />
                <button type="button" className="gilla-upload-label" onClick={() => fileRef.current?.click()}>
                  <Upload size={15} aria-hidden="true" /> {background ? t.replacePhoto : t.uploadPhoto}
                </button>
                {background && (
                  <button
                    type="button"
                    className="gilla-icon-btn"
                    onClick={() => setBackground(null)}
                  >
                    <X size={15} aria-hidden="true" /> {t.removePhoto}
                  </button>
                )}
              </div>
              <div className="gilla-toggles">
                <button type="button" className="gilla-chip" aria-pressed={look.frame === 'square'} onClick={() => update({ frame: 'square' })}>
                  {t.square}
                </button>
                <button type="button" className="gilla-chip" aria-pressed={look.frame === 'circle'} onClick={() => update({ frame: 'circle' })}>
                  {t.circle}
                </button>
                <button type="button" className="gilla-chip" aria-pressed={look.stickerOutline} onClick={() => update({ stickerOutline: !look.stickerOutline })}>
                  {t.stickerOutline}
                </button>
                <button type="button" className="gilla-chip" aria-pressed={look.transparentBg} onClick={() => update({ transparentBg: !look.transparentBg })}>
                  {t.transparent}
                </button>
              </div>
              {look.frame === 'circle' && <Chips lang={lang} label={t.ring} value={look.ring} options={GILLA_RINGS} onChange={(id) => update({ ring: id })} />}
            </>
          )}

          {tab === 'view' && (
            <>
              <div className="gilla-sliders">
                {(
                  [
                    ['turn', t.turn, -65, 65, 1],
                    ['tilt', t.tilt, -30, 30, 1],
                    ['zoom', t.zoom, 0.8, 1.65, 0.01],
                  ] as const
                ).map(([key, label, min, max, step]) => (
                  <div className="gilla-slider-row" key={key}>
                    <label htmlFor={`gilla-slider-${key}`}>{label}</label>
                    <input
                      id={`gilla-slider-${key}`}
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={look[key]}
                      onChange={(event) => update({ [key]: Number(event.target.value) })}
                    />
                    <span>{key === 'zoom' ? `${look.zoom.toFixed(2)}×` : `${look[key]}°`}</span>
                  </div>
                ))}
              </div>
              <Chips lang={lang} label={t.lighting} value={look.lighting} options={GILLA_LIGHTING} onChange={(id) => update({ lighting: id })} />
              {look.lighting === 'flashlight' && <p className="gilla-field-sub">{t.flashlightHint}</p>}
            </>
          )}
        </div>
        <p className="gilla-field-sub">{t.savedLocally}</p>
      </div>
    </div>
  );
}

/** Starter looks that load into the stage in one click. */
export function GillaStarterShelf({ lang }: { lang: GillaLang }) {
  const copy = GILLA_PAGE[lang];
  return (
    <section className="meme-wrap meme-section" aria-labelledby="gilla-starters" id="starter-looks">
      <div className="meme-section-heading">
        <h2 id="gilla-starters">{copy.starterTitle}</h2>
        <p>{copy.starterNote}</p>
      </div>
      <div className="gilla-presets-grid">
        {GILLA_STARTER_PRESETS.map((preset) => (
          <article className="gilla-preset-card" key={preset.id}>
            <div className="gilla-preset-top">
              <span className="gilla-preset-swatch" style={{ background: preset.state.furHex ?? DEFAULT_GILLA_LOOK.furHex }}>
                {preset.state.furCode ?? DEFAULT_GILLA_LOOK.furCode}
              </span>
              <h3>{gillaLabel(preset.name, lang)}</h3>
            </div>
            <p>{gillaLabel(preset.summary, lang)}</p>
            <button
              type="button"
              className="gilla-chip"
              onClick={() => {
                window.dispatchEvent(new CustomEvent(GILLA_LOOK_LOAD_EVENT, { detail: preset.state }));
                document.getElementById('gilla-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {copy.loadPreset}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
