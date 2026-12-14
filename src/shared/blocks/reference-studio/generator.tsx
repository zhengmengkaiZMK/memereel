'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, ImagePlus, Sparkles } from 'lucide-react';
import { useLocale } from 'next-intl';
import { Link, useRouter } from '@/core/i18n/navigation';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/shared/components/ui/dialog';
import { Progress } from '@/shared/components/ui/progress';
import { useAppContext } from '@/shared/contexts/app';
import { useIsMobile } from '@/shared/hooks/use-mobile';
import { getRelayModels, getTaskRelayModels, getFalReferenceModel, getFalWanReferenceModel, getFalKlingV4ReferenceModel, getFalHappyWanReferenceModel, getBaiduSeedanceModel, BAIDU_SEEDANCE_MODEL } from '@/shared/lib/ai-models';
import { track } from '@/shared/lib/analytics';
import { isPrivateFalVideoPath, videoDownloadUrl } from '@/shared/lib/private-video-url';
import { VideoShareBar } from '@/shared/blocks/share/share-bar';
import { TemplateDef } from './templates';
import { StarterPackDialog } from './starter-pack-dialog';
import { getVideoGenerationCost, getOmniVideoCost, getFalReferenceVideoCost, getFalWanReferenceVideoCost, getFalKlingV4VideoCost, getFalHappyWanVideoCost, hasVideoPricingConfig } from '@/shared/lib/video-cost';
import { checkImageSpec, measureImage, measureImageFile, formatRatio, type ImageMeta, type ImageRequirementIssue } from '@/shared/lib/image-requirements';
import { LazyVideo } from '@/shared/blocks/common/lazy-video';

const defaults = [
  { value: 'google/veo-3.1', label: 'Veo 3.1 · Replicate', provider: 'replicate' },
  { value: 'openai/sora-2', label: 'Sora 2 · Replicate', provider: 'replicate' },
  { value: 'fal-ai/wan-pro/image-to-video', label: 'Wan Pro · Fal', provider: 'fal' },
  { value: 'sora-2-pro-image-to-video', label: 'Sora 2 Pro · Kie', provider: 'kie' },
];
function urls(raw: string | null): string[] {
  try {
    const data = JSON.parse(raw || '{}');
    const output = data.videos ?? data.output ?? data.video ?? data.data ?? [];
    return (Array.isArray(output) ? output : [output]).map((v: any) => typeof v === 'string' ? v : v?.url ?? v?.uri ?? v?.videoUrl ?? v?.src).filter((v: unknown): v is string => typeof v === 'string' && (/^https?:\/\//.test(v) || isPrivateFalVideoPath(v)));
  } catch { return []; }
}
// Sample-rail thumbnail: try the poster image first (site-hosted clips have
// a matching -poster.jpg); when the poster is missing (admin-uploaded
// multi-video slots have no poster file) fall back to the video's own first
// frame via preload="metadata" — shows a frame without playing or a full
// download, so the card never renders as a black box.
function SampleThumb({ video, poster }: { video: string; poster: string }) {
  const [posterBroken, setPosterBroken] = useState(false);
  useEffect(() => { setPosterBroken(false); }, [poster]);
  if (posterBroken) {
    return <video src={`${video}#t=0.1`} preload="metadata" muted playsInline aria-hidden="true" />;
  }
  return <img src={poster} alt="" aria-hidden="true" onError={() => setPosterBroken(true)} />;
}
type TemplateGeneratorProps = Readonly<{
  template: TemplateDef;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  allowPromptEdit?: boolean;
  preferModel?: string;
  embedded?: boolean;
  preferReference?: boolean;
  /** Template detail pages: attempt audible autoplay for the preview video. */
  previewStartsUnmuted?: boolean;
  onBusyChange?: (busy: boolean) => void;
}>;

export function TemplateGenerator({
  template,
  open,
  onOpenChange,
  allowPromptEdit = false,
  preferModel,
  embedded = false,
  preferReference = false,
  previewStartsUnmuted = false,
  onBusyChange,
}: TemplateGeneratorProps) {
  const zh = useLocale() === 'zh';
  const text = (en: string, cn: string) => zh ? cn : en;
  const { user, configs, configsStatus, fetchConfigs, signModalMode, setIsShowSignModal, fetchUserCredits, isCheckSign } = useAppContext();
  const router = useRouter();
  const isMobile = useIsMobile();
  const [showStarterPack, setShowStarterPack] = useState(false);
  // The embedded form is in the server HTML. AUTH_SECRET exists only on the
  // server, so isCheckSign starts true there and false in the browser. Hold
  // the account-check label until after mount so both renders match.
  const [embedHydrated, setEmbedHydrated] = useState(false);
  useEffect(() => {
    if (embedded) setEmbedHydrated(true);
  }, [embedded]);
  const checkingAccount = (embedded && !embedHydrated) || isCheckSign;
  const relay = getRelayModels(configs, 'video').filter((m) => m.scenes.includes('image-to-video'));
  const taskRelay = getTaskRelayModels(configs, 'video').filter((m) => m.scenes.includes('image-to-video'));
  const falRefModel = getFalReferenceModel(configs);
  const falRefList = falRefModel ? [falRefModel] : [];
  const falWanModel = getFalWanReferenceModel(configs);
  const falWanList = falWanModel ? [falWanModel] : [];
  const falV4Model = getFalKlingV4ReferenceModel(configs);
  const falV4List = falV4Model ? [falV4Model] : [];
  const falHappyWanModel = getFalHappyWanReferenceModel(configs);
  const falHappyWanList = falHappyWanModel ? [falHappyWanModel] : [];
  const baiduSeedanceModel = getBaiduSeedanceModel(configs);
  const baiduSeedanceList = baiduSeedanceModel ? [baiduSeedanceModel] : [];
  const relayList = configs.media_relay_enabled === 'true' ? relay : [];
  const taskRelayList = configs.task_relay_enabled === 'true' ? taskRelay : [];
  // per-family model gating: the admin multi-select (viral_family_models_*)
  // stores a JSON array of model values; only checked models show in the
  // dialog and are accepted by the generate route. Empty/unset → show all
  // (compatibility fallback for families the admin has not configured yet).
  const family = template.family;
  // Fixed-length templates (e.g. the 22s Coincidance duet): the choreography
  // tracks the song beat-for-beat, so the dialog offers exactly the clip
  // length and models that cannot reach it are filtered out below.
  const fixedClip = template.fixedDuration && template.preferredDuration && template.preferredDuration >= 2 && template.preferredDuration <= 30
    ? template.preferredDuration
    : null;
  // multi-video families: the admin fills up to 4 reference-video slots
  // (viral_family_video_N_<family>), each with its own prompt, duration,
  // photo count and label. Presence-driven — a family becomes multi-video as
  // soon as slot 1 has a video; with zero filled slots this resolves to the
  // legacy single-video path below (familyRefVideo / family prompt).
  const variants = Array.from({ length: 12 }, (_, i) => i + 1)
    .map((n) => {
      const video = (configs[`viral_family_video_${n}_${family}`] as string | undefined)?.trim() || '';
      if (!video) return null;
      return {
        n,
        video,
        label: (configs[`viral_family_video_label_${n}_${family}`] as string | undefined)?.trim() || '',
        prompt: (configs[`viral_family_video_prompt_${n}_${family}`] as string | undefined)?.trim() || '',
        duration: Number(configs[`viral_family_video_duration_${n}_${family}`]) || 0,
        slots: Number(configs[`viral_family_video_slots_${n}_${family}`]) || 0,
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);
  const isMultiVideo = variants.length > 0;
  // a card of a multi-video family can preselect its own sample slot
  // (template.variantSlot, 1-based) so the preview matches the clicked card
  const [variantIdx, setVariantIdx] = useState(() => (template.variantSlot && template.variantSlot > 1 ? template.variantSlot - 1 : 0));
  const activeVariant = isMultiVideo ? variants[Math.min(variantIdx, variants.length - 1)] : null;
  const familyAllowedModels: string[] = (() => {
    const raw = (configs[`viral_family_models_${family}`] as string | undefined)?.trim();
    if (!raw) return [];
    try { const v = JSON.parse(raw); return Array.isArray(v) ? v.filter((x: unknown) => typeof x === 'string') : []; } catch { return []; }
  })();
  const familyDefaultModel = (configs[`viral_family_default_model_${family}`] as string | undefined)?.trim() || '';
  const models = relayList.length || taskRelayList.length || falRefList.length || falWanList.length || falV4List.length || falHappyWanList.length || baiduSeedanceList.length ? [...relayList, ...taskRelayList, ...falRefList, ...falWanList, ...falV4List, ...falHappyWanList, ...baiduSeedanceList] : defaults;
  // family gating: only admin-checked models are selectable for this family;
  // if the checked list no longer intersects the connected models (e.g. a
  // relay source was disabled after checking), fall back to the full list so
  // the dialog stays usable — the generate route still enforces the list
  const gatedModels = models.filter((m) => familyAllowedModels.includes(m.value));
  const referenceModels = [...falWanList, ...falV4List, ...falHappyWanList, ...baiduSeedanceList, ...falRefList];
  const availableModels = gatedModels.length ? gatedModels : models;
  // Fixed-length templates: keep only models whose upstream duration range
  // reaches the clip length (anything over 15s means Kling v4 / Seedance
  // 2.5). If no connected model qualifies, keep the list untouched so the
  // dialog stays usable — the generate route still rejects invalid durations.
  const clipSafeModels = fixedClip
    ? (() => {
        const capable = availableModels.filter((candidate) => {
          const isV4 = candidate.provider === 'fal' && !!falV4Model && candidate.value === falV4Model.value;
          const isSeedance = candidate.provider === 'baidu' && candidate.value === BAIDU_SEEDANCE_MODEL;
          const maxDuration = isV4 || isSeedance ? 30 : 15;
          return fixedClip <= maxDuration;
        });
        return capable.length ? capable : availableModels;
      })()
    : availableModels;
  const hasMotionReference = !!(activeVariant?.video || configs[`viral_family_reference_video_${family}`]?.trim() || template.referenceVideo);
  const photoModels = clipSafeModels.filter((candidate) =>
    !referenceModels.some((reference) => reference.value === candidate.value && reference.provider === candidate.provider)
  );
  const allowedModels = preferReference && !hasMotionReference && photoModels.length ? photoModels : clipSafeModels;
  const preferredReference = preferReference && hasMotionReference
    ? referenceModels.find((reference) => allowedModels.includes(reference))
    : undefined;
  const [selected, setSelected] = useState('');
  const selectedModel = allowedModels.find((m) => `${m.provider}:${m.value}` === selected);
  const model = selectedModel
    ?? (preferModel ? allowedModels.find((m) => m.value.toLowerCase() === preferModel.toLowerCase()) : undefined)
    ?? (familyDefaultModel ? allowedModels.find((m) => m.value === familyDefaultModel) : undefined)
    ?? preferredReference
    ?? allowedModels.find((m) => m.value === 'grok-imagine-video-1.5')
    ?? allowedModels[0];
  const unsupported1080 = model?.value === 'grok-imagine-video-1.5';
  const single = model?.provider === 'media-relay' && model.value !== 'grok-imagine-video-1.5';
  const isTaskRelay = model?.provider === 'task-relay';
  // fal / baidu Kling O3 Pro Reference: template motion video + user photos, billed per second
  const isFalRef = ['fal', 'baidu'].includes(model?.provider || '') && !!falRefModel && model.value === falRefModel.value;
  // fal / baidu Wan 3.0 Reference: same family behavior, plus resolution tiers.
  // Upstream allows 2-30s; the dialog hides 20s and 30s until we turn them back on.
  const isFalWan = ['fal', 'baidu'].includes(model?.provider || '') && !!falWanModel && model.value === falWanModel.value;
  // fal Kling v4 Reference: fal channel only, 720p/1080p tiers, 3-30s, no audio switch — audio is generated natively
  const isFalV4 = model?.provider === 'fal' && !!falV4Model && model.value === falV4Model.value;
  // fal Happy Wan Reference: fal channel only, 720p/1080p tiers, 2-15s, adaptive/16:9/9:16/1:1, native audio switch (default on)
  const isFalHappyWan = model?.provider === 'fal' && !!falHappyWanModel && model.value === falHappyWanModel.value;
  // baidu Seedance 2.5: net-new model, same dialog behavior as the Wan reference
  const isBaiduSeedance = model?.provider === 'baidu' && model.value === BAIDU_SEEDANCE_MODEL;
  // gemini-omni-1.1-flash: 3-10s, 360p/720p/1080p, reference clips capped at 10s
  const isOmni = isTaskRelay && !!model && model.value.toLowerCase().startsWith('gemini-omni');
  // Kling reference: output resolution follows the reference video — show only 720p
  const resolutionOptions = isFalRef
    ? ['720p']
    : isFalV4 || isFalHappyWan
      ? ['720p', '1080p']
      : isFalWan || isBaiduSeedance
      ? ['480p', '720p', '1080p']
      : !isTaskRelay
        ? ['480p', '720p', '1080p']
        : isOmni
          ? ['360p', '720p', '1080p']
          : model!.value.toLowerCase() === 'minimax-h3' ? ['768P', '2K'] : ['720p'];
  const preferredDuration = template.preferredDuration ?? 8;
  // A template whose own clip defines the length (e.g. the 22s Coincidance
  // duet) must be able to offer exactly that length on models that accept
  // arbitrary durations in the 3-30s range (Kling v4, Baidu Seedance).
  const clipDuration =
    preferredDuration >= 3 && preferredDuration <= 30 ? [preferredDuration] : [];
  const wanDurations = preferredDuration >= 2 && preferredDuration <= 15
    ? [...new Set([5, 10, 15, preferredDuration])].sort((a, b) => a - b)
    : [5, 10, 15];
  const baseDurationOptions = activeVariant?.duration
    ? [activeVariant.duration]
    : fixedClip
      ? [fixedClip]
      : isFalV4 || isBaiduSeedance
      ? [...new Set([5, 10, 15, 20, 30, ...clipDuration])].sort((a, b) => a - b)
      : isFalHappyWan
        ? [5, 10, 15]
        : isFalWan
        ? wanDurations
        : isFalRef
          ? (model.provider === 'baidu' ? [3, 5, 8] : [3, 5, 8, 10, 12, 15])
          : isOmni ? [4, 6, 8, 10] : [8, 12, 15];
  // Pimpwalk's walk-in reads in a short clip. Kling v4 accepts 3 seconds;
  // other templates keep the shared duration list.
  const durationOptions = template.id === 'pimpwalk-entrance' && !activeVariant?.duration && (isFalV4 || isBaiduSeedance || isFalWan || isFalRef || isOmni || isFalHappyWan)
    ? [...new Set([3, ...baseDurationOptions])].sort((a, b) => a - b)
    : baseDurationOptions;
  const ratioOptions = (isFalWan || isBaiduSeedance || isFalHappyWan)
    ? ['adaptive', '16:9', '9:16', '1:1']
    : isFalRef || isFalV4 ? ['auto', '16:9', '9:16', '1:1'] : isOmni ? ['16:9', '9:16'] : ['16:9', '9:16', '1:1'];
  const keepAudio = configs.fal_kling_reference_keep_audio !== 'false';
  // family-level admin config: all templates of a family share one prompt and
  // one reference video (per studio workflow);
  // `family` and the model-gating parse live above (before the model list)
  const familyRefVideo = (configs[`viral_family_reference_video_${family}`] as string | undefined)?.trim() || template.referenceVideo || '';
  const familyRefAudio = (configs[`viral_family_reference_audio_${family}`] as string | undefined)?.trim() || '';
  // Without a reference track, Wan audio follows the admin setting.
  const wanAllowGenerated = configs.fal_wan_reference_allow_generated_audio !== 'false';
  const effectivePrompt = (configs[`viral_family_prompt_${family}`] as string | undefined)?.trim() || template.prompt;
  // active variant overrides: the selected slot's reference video wins over
  // the legacy single-video setting; its prompt falls back to the family
  // prompt, then to the template's built-in one
  const refVideo = activeVariant?.video || familyRefVideo;
  const effectiveVariantPrompt = activeVariant ? (activeVariant.prompt || effectivePrompt) : effectivePrompt;
  // prompt is sent to the model VERBATIM — no hidden suffixes are appended.
  // The admin-configured family prompt (or the user's own edit) is the whole
  // instruction; casting/motion guidance belongs in the admin prompt itself.
  const maxSlots = template.slots ?? 2;
  // the widest photo requirement across the family's variants — upload
  // arrays are padded to this so any slot count the admin picks works
  const totalSlots = Math.max(maxSlots, ...variants.map((v) => v.slots));
  const previewVideo = template.previewVideo;
  const defaultImages = [...(template.images ?? [])];
  while (defaultImages.length < totalSlots) defaultImages.push(null);
  // Display never falls back to the admin family reference video: it is the
  // model's motion input only, while previewVideo is the public sample.
  const activePreviewVideo = activeVariant?.video || previewVideo;
  // Every template ships a `<id>-poster.jpg` next to its mp4. Showing it as
  // the video poster means the first paint is a real frame (~40KB image)
  // instead of a dark gradient — critical on mobile, where iOS Low Power
  // Mode blocks autoplay/preload and left users staring at an empty box.
  const posterOf = (videoPath: string) => videoPath.replace(/\.mp4(?=\?|$)/, '-poster.jpg');
  const activePoster = activeVariant ? posterOf(activeVariant.video) : template.poster ?? (activePreviewVideo ? posterOf(activePreviewVideo) : null);
  // how many upload cards show right now: the selected variant's photo
  // count when it has one, otherwise the template's own slot count
  const slotCount = activeVariant?.slots || maxSlots;
  const [images, setImages] = useState<(string | null)[]>(defaultImages);
  const [custom, setCustom] = useState<boolean[]>(defaultImages.map(() => false));
  const imageCacheKey = `memereel-reference-images:${template.id}`;
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(imageCacheKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as { images?: (string | null)[]; custom?: boolean[] };
      if (Array.isArray(saved.images) && saved.images.some(Boolean)) {
        setImages(saved.images);
        if (Array.isArray(saved.custom)) setCustom(saved.custom);
      }
    } catch {
      // ignore restore errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template.id]);
  useEffect(() => {
    if (!custom.some(Boolean)) return;
    try {
      sessionStorage.setItem(imageCacheKey, JSON.stringify({ images, custom }));
    } catch {
      // ignore quota errors
    }
  }, [images, custom, imageCacheKey]);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (new URLSearchParams(window.location.search).get('checkout') !== 'success') return;
    void fetchUserCredits();
    document.getElementById('generator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [fetchUserCredits]);
  const [uploading, setUploading] = useState<boolean[]>(defaultImages.map(() => false));
  const [draggingSlot, setDraggingSlot] = useState<number | null>(null);
  // per-slot pixel size recorded at upload time — used by the Kling v4
  // pre-flight check so image-spec failures surface before credits are spent
  const [imageMeta, setImageMeta] = useState<Record<number, ImageMeta>>({});
  const [imageIssues, setImageIssues] = useState<{ slot: number; issues: ImageRequirementIssue[] }[]>([]);
  const [imageWarnOpen, setImageWarnOpen] = useState(false);
  const [promptDraft, setPromptDraft] = useState('');
  // keep the editable prompt in sync with the template / config override /
  // selected multi-video sample
  useEffect(() => {
    if (embedded || open) setPromptDraft(effectiveVariantPrompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, embedded, template.id, variantIdx]);
  const prompt = allowPromptEdit && promptDraft.trim() ? promptDraft.trim() : effectiveVariantPrompt;
  const [ratio, setRatio] = useState(template.aspectRatio ?? '9:16');
  const [resolution, setResolution] = useState('720p');
  const [duration, setDuration] = useState<number | null>(null);
  // transient-safe values: while switching models the state may briefly hold the
  // previous model's tier (the reset effects run after render) — cost functions
  // throw on invalid tiers, so always compute from clamped values, never in-render raw state
  const activeRatio = ratioOptions.includes(ratio) ? ratio : ratioOptions[0];
  const activeResolution = resolutionOptions.includes(resolution) ? resolution : resolutionOptions[0];
  const requestedDuration = duration ?? preferredDuration;
  const activeDuration = durationOptions.reduce((closest, value) =>
    Math.abs(value - requestedDuration) < Math.abs(closest - requestedDuration) ? value : closest
  );
  useEffect(() => {
    if (model && !resolutionOptions.includes(resolution)) setResolution(resolutionOptions[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model?.provider, model?.value]);
  // plan entitlement: starter-tier / free users are capped at 480p/720p —
  // demote an already-selected HD tier once credits (and hdAllowed) load
  const hdAllowed = user?.credits?.hdAllowed !== false;
  const isHdTier = (v: string) => v === '1080p' || v === '2K';
  useEffect(() => {
    if (!hdAllowed && isHdTier(resolution)) {
      setResolution(resolutionOptions.find((v) => !isHdTier(v)) ?? resolutionOptions[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hdAllowed, resolution, model?.provider, model?.value]);
  const costTier = activeResolution === '768P' ? '720p' : activeResolution === '2K' ? '1080p' : activeResolution;
  const costCredits = isFalRef
    ? getFalReferenceVideoCost(activeDuration, configs)
    : isFalV4
      ? getFalKlingV4VideoCost(activeResolution, activeDuration, configs)
      : isFalHappyWan
        ? getFalHappyWanVideoCost(activeResolution, activeDuration, configs)
        : isFalWan || isBaiduSeedance
      ? getFalWanReferenceVideoCost(activeResolution, activeDuration, configs)
      : isOmni
        ? getOmniVideoCost(activeResolution, activeDuration, configs)
        : getVideoGenerationCost(costTier, activeDuration, configs);
  // The credit figure above is only true once configs arrive: the model, its
  // duration options and the per-second rate all come from `configs`, which is
  // fetched in the browser (POST /api/config/get-configs). Before that the code
  // falls back to the built-in model list, and the price it computes is one no
  // user is ever charged. So the line stays at a placeholder until the settings
  // are really in — but it must not sit there forever: when the request fails
  // (or a header-less page never starts one) the placeholder would be a lie.
  const [configsRequested, setConfigsRequested] = useState(false);
  useEffect(() => {
    if (configsStatus !== 'idle' || configsRequested) return;
    setConfigsRequested(true);
    fetchConfigs();
  }, [configsStatus, configsRequested, fetchConfigs]);
  // A 200 with an empty or truncated payload counts as unavailable, not as
  // ready: the pricers would then answer with their built-in defaults, which is
  // the number #39 was about. A payload that merely leaves some key out is fine
  // - the server falls back the same way, so client and charge still agree.
  const creditState: 'pending' | 'known' | 'unavailable' =
    configsStatus === 'ready'
      ? (preferReference || hasVideoPricingConfig(configs))
        ? 'known'
        : 'unavailable'
      : configsStatus === 'error'
        ? 'unavailable'
        : 'pending';
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    onBusyChange?.(busy || uploading.some(Boolean));
  }, [busy, onBusyChange, uploading]);
  const [task, setTask] = useState<{ id: string; start: number } | null>(null);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<'uploading' | 'pending' | 'processing' | null>(null);
  const [result, setResult] = useState<string>('');
  const [shareTaskId, setShareTaskId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const lock = useRef(false);
  const creditsRef = useRef(fetchUserCredits);
  creditsRef.current = fetchUserCredits;
  // progress creeps smoothly toward the cap of the current stage between polls
  useEffect(() => {
    if (!busy || !stage) return;
    const cap = stage === 'processing' ? 92 : stage === 'pending' ? 45 : 20;
    const timer = setInterval(() => setProgress((p) => Math.min(cap, p + Math.max(0.4, (cap - p) * 0.035))), 700);
    return () => clearInterval(timer);
  }, [busy, stage]);
  useEffect(() => {
    if (!task) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        if (Date.now() - task.start > 900000) throw new Error(text('Timed out. Check your task history before retrying.', '等待超时，请先在生成记录中查看任务，避免重复扣费。'));
        const response = await fetch('/api/ai/query', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ taskId: task.id }) });
        const payload = await response.json();
        if (!response.ok || payload.code !== 0) throw new Error(preferReference ? text('Unable to check progress. Open your generation history for updates.', '暂时无法查询进度，请在生成记录中查看。') : payload.message || 'Query failed');
        if (cancelled) return;
        const data = payload.data;
        if (data.status === 'pending') { setStage((s) => (s === 'processing' ? s : 'pending')); setProgress((p) => Math.max(p, 30)); }
        if (data.status === 'processing') { setStage('processing'); setProgress((p) => Math.max(p, 55)); }
        if (data.status === 'failed' || data.status === 'canceled') {
          const rawError = String((data.taskInfo as { errorMessage?: string } | null)?.errorMessage || '');
          const rejectedReference = /invalid argument|HTTP 400|real person|sensitive content|privacy|content policy/i.test(rawError);
          throw new Error(rejectedReference
            ? preferReference
              ? text('The reference material may contain restricted content. Try a different photo. Credits were refunded.', '参考素材可能包含受限制的内容，请更换照片后重试。积分已退回。')
              : text('The model rejected this request — the reference material likely contains restricted content such as real people, movie characters or celebrity faces. Try your own photos or switch to another model. Credits were refunded.', '模型拒绝了本次请求——参考素材可能包含受限制内容（如真人、影视角色或名人面孔）。请更换为你自己的照片，或改用其他模型。积分已退回。')
            : text('Generation canceled or failed. Credits were refunded.', '生成已取消或失败，积分已退回。'));
        }
        if (data.status === 'success') {
          const video = [...urls(data.taskInfo), ...urls(data.taskResult)][0];
          if (!video) throw new Error(text('No video returned.', '模型没有返回视频。'));
          track('render_success', {
            template: family,
            model: model?.value,
            credits: costCredits,
            render_seconds: Math.round((Date.now() - task.start) / 1000),
          });
          setProgress(100); setStage(null);
          setShareTaskId(task.id);
          setResult(video); setTask(null); setBusy(false); lock.current = false;
          void creditsRef.current();
          return;
        }
        timer = setTimeout(poll, 5000);
      } catch (e) {
        if (cancelled) return;
        track('render_failed', {
          template: family,
          reason: (e instanceof Error ? e.message : 'query failed').slice(0, 120),
        });
        setError(e instanceof Error ? e.message : 'Query failed'); setTask(null); setBusy(false); setStage(null); setProgress(0); lock.current = false;
        void creditsRef.current();
      }
    };
    void poll();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [task, zh]);
  // Owner-only replay of one finished video. It reads the saved result and does
  // not start a generation or charge credits. Anyone without this exact link
  // keeps the normal template page.
  useEffect(() => {
    if (template.id !== 'to-me-my-x-men' || typeof window === 'undefined') return;
    const requested = new URLSearchParams(window.location.search).get('resultTask');
    if (requested !== '000a20f4-a9cf-4c87-adbe-bccc64b6cc8e') return;
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch('/api/ai/query', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ taskId: requested }),
        });
        const payload = await response.json();
        if (cancelled) return;
        const data = payload?.data;
        const taskInfo = typeof data?.taskInfo === 'string' ? data.taskInfo : JSON.stringify(data?.taskInfo || {});
        const taskResult = typeof data?.taskResult === 'string' ? data.taskResult : null;
        const video = [...urls(taskInfo), ...urls(taskResult)][0];
        if (!response.ok || payload?.code !== 0 || data?.status !== 'success' || !video) {
          setError(text('Sign in with the account that made this video, then reload this page.', '请用生成这条视频的账号登录后再刷新本页。'));
          return;
        }
        setShareTaskId(requested);
        setResult(video);
        document.getElementById('generator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch {
        if (!cancelled) setError(text('This saved video could not be loaded.', '这条已生成的视频暂时无法加载。'));
      }
    })();
    return () => { cancelled = true; };
  }, [template.id, zh]);
  // Keep the chosen file in memory only while the account dialog is open.
  // Signing up resumes the upload, never a billable generation.
  const pendingPhoto = useRef<{ file: File; index: number; templateId: string } | null>(null);
  useEffect(() => {
    const pending = pendingPhoto.current;
    if (!pending) return;
    if (!user && signModalMode && pending.templateId === template.id) return;
    pendingPhoto.current = null;
    if (user && pending.templateId === template.id) void upload(pending.file, pending.index);
  }, [user, signModalMode, template.id]);

  function requestAccount(surface: 'upload' | 'generator') {
    track('signup_wall', { template: family, surface });
    if (!embedded) onOpenChange(false);
    setIsShowSignModal(true, preferReference ? 'sign-up' : 'sign-in');
  }

  async function upload(file: File | undefined, index: number) {
    if (!file) return;
    if (!user) {
      if (embedded && preferReference) pendingPhoto.current = { file, index, templateId: template.id };
      requestAccount('upload');
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setError(text('Use a JPG, PNG or WebP image under 10 MB.', '请上传 10 MB 以内的 JPG、PNG 或 WebP 图片。')); return;
    }
    setUploading((s) => s.map((v, i) => i === index ? true : v)); setError('');
    // record the pixel size now — the generate-time Kling v4 pre-flight uses
    // it; a failed read is not fatal, generate() re-measures from the URL
    try {
      const meta = await measureImageFile(file);
      setImageMeta((s) => ({ ...s, [index]: meta }));
    } catch { /* size unknown; generate-time fallback re-measures */ }
    try {
      const body = new FormData(); body.append('files', file);
      const response = await fetch('/api/storage/upload-image', { method: 'POST', body });
      const payload = await response.json();
      if (!response.ok || payload.code !== 0 || !payload.data?.urls?.[0]) throw new Error(text('Upload failed. Please try again.', '上传失败，请重试。'));
      setImages((s) => s.map((v, i) => i === index ? payload.data.urls[0] : v));
      setCustom((s) => s.map((v, i) => i === index ? true : v));
      track('upload_photo', { template: family, slot: index + 1 });
    } catch (e) { setError(e instanceof Error ? e.message : 'Upload failed'); }
    finally { setUploading((s) => s.map((v, i) => i === index ? false : v)); }
  }
  const uploadedCache = useRef<Record<string, string>>({});
  async function ensureUploadable(src: string): Promise<string> {
    if (/^https?:\/\//.test(src)) return src;
    if (uploadedCache.current[src]) return uploadedCache.current[src];
    const blob = await (await fetch(src)).blob();
    const file = new File([blob], `${template.id}-${src.endsWith('-a.jpg') ? 'a' : 'b'}.jpg`, { type: blob.type || 'image/jpeg' });
    const body = new FormData(); body.append('files', file);
    const response = await fetch('/api/storage/upload-image', { method: 'POST', body });
    const payload = await response.json();
    if (!response.ok || payload.code !== 0 || !payload.data?.urls?.[0]) throw new Error(text('Upload failed. Please try again.', '上传失败，请重试。'));
    uploadedCache.current[src] = payload.data.urls[0];
    return payload.data.urls[0];
  }
  async function generate() {
    if (!user) return requestAccount('generator');
    if (lock.current || !model) return;
    if (preferReference && creditState !== 'known') {
      setError(text('Credit pricing is unavailable. Reload before generating.', '积分价格暂不可用，请刷新后再生成。'));
      return;
    }
    // The session can arrive before the balance. Avoid treating that as zero.
    if (preferReference && !user.credits) {
      void fetchUserCredits();
      setError(text('Checking your balance. Please try again in a moment.', '正在查询积分余额，请稍后重试。'));
      return;
    }
    // 2) credits / plan check — not enough: send the user to the pricing page
    if ((user.credits?.remainingCredits ?? 0) < costCredits) {
      track('insufficient_credits', {
        template: family,
        cost_credits: costCredits,
        balance: user.credits?.remainingCredits ?? 0,
        surface: isMobile ? 'mobile_pack' : 'pricing',
      });
      if (isMobile) {
        setShowStarterPack(true);
        return;
      }
      setError(text('Insufficient credits. Taking you to the pricing page…', '积分不足，正在前往购买页…'));
      setTimeout(() => router.push('/pricing'), 1200);
      return;
    }
    if (unsupported1080 && activeResolution === '1080p') { setError(text('This model supports up to 720p. Choose another model for 1080p.', '当前模型最高支持 720p，1080p 请切换其他模型。')); return; }
    if (!hdAllowed && isHdTier(activeResolution)) { setError(text('1080p export requires a Popular, Creator, or Max pack, or a Plus or Pro subscription.', '1080p 导出适用于 Popular、Creator、Max 积分包及 Plus、Pro 订阅。')); return; }
    const usable = images.slice(0, slotCount);
    const input = single ? usable.slice(0, 1) : usable;
    if (!input.length || input.some((v) => !v)) { setError(text('Please upload the reference images.', '请先上传参考图片。')); return; }
    if ((isFalRef || isFalWan || isFalV4 || isFalHappyWan || isBaiduSeedance) && !refVideo) {
      setError(text('This template has no reference video configured yet. Please try again later.', '该模板尚未配置参考视频，请稍后再试。'));
      return;
    }
    lock.current = true;
    setBusy(true);
    // Image pre-flight for every model: upstream (Kling, and photo-to-video
    // models generally) rejects photos with a side under 300px or an aspect
    // ratio outside 0.4–2.5. Those failures otherwise reach the user only as
    // an opaque generation error after credits were spent — check the
    // uploaded photos here and explain exactly which photo fails and why.
    {
      const problems: { slot: number; issues: ImageRequirementIssue[] }[] = [];
      for (let i = 0; i < input.length; i++) {
        const src = input[i];
        if (!src) continue;
        let meta = imageMeta[i];
        if (!meta) {
          try { meta = await measureImage(src); setImageMeta((s) => ({ ...s, [i]: meta! })); } catch { continue; }
        }
        const issues = checkImageSpec(meta);
        if (issues.length) problems.push({ slot: i + 1, issues });
      }
      if (problems.length) {
        lock.current = false;
        setBusy(false);
        setImageIssues(problems);
        setImageWarnOpen(true);
        track('image_rejected_precheck', { template: family, count: problems.length });
        return;
      }
    }
    // 3) all checks passed — start generation
    setError(''); setResult(''); setShareTaskId(null);
    setProgress(8); setStage('uploading');
    try {
      const resolved = await Promise.all(input.map((v) => ensureUploadable(v!)));
      setProgress(18); setStage('pending');
      // task-relay models: the family's admin-configured reference video
      // (业务素材) is the single motion-reference source — configured means
      // passed, missing means photos + prompt only (no built-in fallback).
      // Omni caps reference clips at 10s, but the 12ai Omni channel rejects
      // ANY video reference (verified 2026-10: even clean clips fail with
      // "invalid argument"), so Omni always runs photo-only.
      // fal reference models (Kling / Wan) use exactly one motion video: the
      // family's admin-configured reference video (validated above), and
      // replace the people with the user photos.
      const body = buildPayload(resolved);
      if (!body) throw new Error('No model selected');
      const response = await fetch('/api/ai/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const payload = await response.json();
      if (!response.ok || payload.code !== 0 || !payload.data?.id) throw new Error(preferReference ? text('Unable to submit this video. Please try again.', '本次视频未能提交，请重试。') : payload.message || 'Generation failed');
      track('generate_submit', {
        template: family,
        model: model.value,
        resolution: activeResolution,
        duration: activeDuration,
        credits: costCredits,
        ...(activeVariant ? { sample: activeVariant.label || activeVariant.n } : {}),
      });
      setTask({ id: payload.data.id, start: Date.now() });
      void creditsRef.current();
    } catch (e) { setError(e instanceof Error ? e.message : 'Generation failed'); setBusy(false); setStage(null); setProgress(0); lock.current = false; }
  }
  // TEMP DEBUG (remove after testing): builds the exact body posted to
  // /api/ai/generate. generate() calls it with the uploaded image URLs; the
  // debug panel calls it with the pre-upload image paths — everything else
  // (prompt, reference video/audio, flags) is byte-identical to the request.
  function buildPayload(resolved: string[]) {
    if (!model) return null;
    const videoInput = isFalRef || isFalWan || isFalV4 || isFalHappyWan || isBaiduSeedance
      ? [refVideo]
      : isTaskRelay && !isOmni && refVideo
        ? [refVideo]
        : [];
    const isMinimax = isTaskRelay && model.value === 'MiniMax-H3';
    const audioRef = isMinimax && configs.minimax_h3_reference_audio_enabled !== 'false' ? familyRefAudio : '';
    const scene = isFalRef || isFalWan || isFalV4 || isFalHappyWan || isBaiduSeedance ? 'video-to-video' : 'image-to-video';
    const wanAudioOn = Boolean(familyRefAudio) || wanAllowGenerated;
    const options: Record<string, unknown> = isFalRef
      ? { image_input: resolved, video_input: videoInput, duration: activeDuration, aspect_ratio: activeRatio, keep_audio: keepAudio }
      : isFalWan
        ? { image_input: resolved, video_input: videoInput, ...(familyRefAudio ? { audio_input: [familyRefAudio] } : {}), duration: activeDuration, aspect_ratio: activeRatio, resolution: activeResolution, audio: wanAudioOn }
        : isFalV4
          ? { image_input: resolved, video_input: videoInput, duration: activeDuration, aspect_ratio: activeRatio, resolution: activeResolution }
          : isFalHappyWan
            ? { image_input: resolved, video_input: videoInput, ...(familyRefAudio ? { audio_input: [familyRefAudio] } : {}), duration: activeDuration, aspect_ratio: activeRatio, resolution: activeResolution, audio: true }
            : isBaiduSeedance
          ? { image_input: resolved, video_input: videoInput, duration: activeDuration, aspect_ratio: activeRatio, resolution: activeResolution }
          : { image_input: resolved, ...(videoInput.length ? { video_input: videoInput } : {}), ...(audioRef ? { audio_input: [audioRef] } : {}), duration: activeDuration, aspect_ratio: activeRatio, resolution: activeResolution };
    return { mediaType: 'video', scene, provider: model.provider, model: model.value, prompt, options, family };
  }
  async function download() {
    setDownloading(true);
    try {
      const response = await fetch(videoDownloadUrl(result), {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!response.ok) throw new Error(text('Download failed. Please try again.', '下载失败，请重试。'));
      const url = URL.createObjectURL(await response.blob());
      const a = document.createElement('a'); a.href = url; a.download = `memereel-${template.id}.mp4`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setError(e instanceof Error ? e.message : 'Download failed'); }
    finally { setDownloading(false); }
  }
  const liveLabel = (value: string) => {
    const base = value.replace(/[.…]+$/u, '');
    return <>{base}<span className="gp-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span></>;
  };
  // multi-video sample rail (left column): thumbnail + duration badge +
  // selected highlight — mirrors the reference layout (picker left, preview
  // right). Hidden when the family has fewer than 2 filled samples.
  const sampleRail = variants.length >= 2 ? (
    <div className="mv-rail" role="group" aria-label={text('Pick a sample', '选择一个样本')}>
      <p className="mv-title">{text('Pick a sample', '选择一个样本')}</p>
      {variants.map((v, i) => (
        <div key={v.n} className={`mv-card ${i === variantIdx ? 'sel' : ''}`}>
          <div className="meme-sample-media">
            <SampleThumb video={v.video} poster={posterOf(v.video)} />
            <LazyVideo src={v.video} className="meme-on-demand-video" sound onDemand />
          </div>
          {!!v.duration && <span className="mv-dur">{text(`${v.duration}s`, `${v.duration}秒`)}</span>}
          <button type="button" aria-pressed={i === variantIdx} className="mv-name" onClick={() => { if (i !== variantIdx) { setVariantIdx(i); track('select_sample', { template: family, sample: v.label || v.n }); } }}>
            {v.label || text(`Sample ${v.n}`, `样本 ${v.n}`)}
          </button>
        </div>
      ))}
    </div>
  ) : null;
  const title = template.name[zh ? 1 : 0];
  const parameterRows: { label: string; options: { value: string | number; label: string; active: boolean; disabled?: boolean; title?: string; select: () => void }[] }[] = [
    {
      label: text('Aspect ratio', '画幅比例'),
      options: ratioOptions.map((value) => ({
        value, label: value === 'adaptive' || value === 'auto' ? text('Auto', '自动') : value,
        active: activeRatio === value, select: () => setRatio(value),
      })),
    },
    {
      label: text('Resolution', '清晰度'),
      options: resolutionOptions.map((value) => {
        const locked = isHdTier(value) && !hdAllowed;
        return {
          value, label: value, active: activeResolution === value,
          disabled: locked || (!isTaskRelay && value === '1080p' && unsupported1080),
          title: locked ? text('Available with Popular, Creator, Max, Plus, or Pro', 'Popular、Creator、Max、Plus、Pro 可用') : undefined,
          select: () => setResolution(value),
        };
      }),
    },
    {
      label: text('Duration', '时长'),
      options: durationOptions.map((value) => ({
        value, label: text(`${value}s`, `${value} 秒`), active: activeDuration === value,
        select: () => setDuration(value),
      })),
    },
  ];
  const stageLabel = stage === 'uploading' ? text('Uploading reference photos…', '正在上传参考照片…')
    : stage === 'pending' ? text('Waiting in queue…', '排队中…') : text('Generating your video…', '正在生成视频…');

  const panel = (
    <div className="gen-modal">
      <div className="meme-studio-inputs">
        <fieldset disabled={busy} className="meme-studio-upload">
          <legend className="meme-studio-legend">{slotCount > 1 ? text('Upload your photos', '上传照片') : text('Upload your photo', '上传照片')}</legend>
          <div className="up-row">
            {Array.from({ length: single ? 1 : slotCount }).map((_, index) => {
              const hint = template.uploadHints?.[index] ?? template.uploadHint;
              const slotLabel = template.uploadLabels?.[index];
              return <label
                key={index}
                className={images[index] ? 'up-card upfilled' : 'up-card'}
                data-dragging={draggingSlot === index || undefined}
                onDragOver={(event) => {
                  if (!event.dataTransfer.types.includes('Files')) return;
                  event.preventDefault();
                  if (!busy && !uploading[index]) setDraggingSlot(index);
                }}
                onDragLeave={(event) => {
                  if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                    setDraggingSlot(null);
                  }
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  setDraggingSlot(null);
                  if (!busy && !uploading[index]) void upload(event.dataTransfer.files[0], index);
                }}
              >
                <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading[index]} onChange={(event) => { void upload(event.target.files?.[0], index); event.target.value = ''; }} />
                <span className="up-ph">
                  {images[index] ? <img src={images[index]!} alt={text('Reference photo', '参考照片')} /> : hint ? <img src={hint} alt={text('Example photo', '示例照片')} /> : <ImagePlus size={27} aria-hidden="true" />}
                </span>
                <span className="up-txt">
                  <b>{slotLabel ? text(slotLabel[0], slotLabel[1]) : slotCount === 1 ? text('Select a photo', '选择照片') : text(`Photo ${index + 1}`, `照片 ${index + 1}`)}</b>
                  <small aria-live="polite" data-uploading={uploading[index] || undefined}>{uploading[index] ? text('Uploading…', '上传中…') : images[index] ? text('Uploaded. Click to replace.', '已上传，点击更换。') : text('Click or drop a photo here', '点击或拖入照片')}</small>
                </span>
              </label>;
            })}
          </div>
          <p className="gen-hint">{text('JPG, PNG or WebP · Up to 10 MB · Minimum 300 × 300', 'JPG、PNG 或 WebP · 最大 10 MB · 至少 300 × 300 像素')}</p>
          {allowPromptEdit && (
            <label className="meme-studio-model">
              {text('Prompt', '提示词')}
              <textarea value={promptDraft} rows={4} onChange={(event) => setPromptDraft(event.target.value)} />
            </label>
          )}
        </fieldset>
        <fieldset disabled={busy} className="meme-studio-settings">
          <legend className="meme-studio-legend">{text('Video settings', '视频参数')}</legend>
          <div className="meme-studio-parameter-grid">
          {parameterRows.map(({ label, options }) => (
            <div key={label} className="meme-studio-option-row">
              <span>{label}</span>
              <div className="meme-studio-options" role="group" aria-label={label}>
                {options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={option.active}
                    disabled={option.disabled}
                    title={option.title}
                    onClick={option.select}
                  >{option.label}</button>
                ))}
              </div>
            </div>
          ))}
          </div>
          {!preferReference && configs.viral_show_model_selector !== 'false' && (
            <label className="meme-studio-model">
              {text('Model', '生成模型')}
              <select value={model ? `${model.provider}:${model.value}` : ''} onChange={(event) => setSelected(event.target.value)}>
                {allowedModels.map((item) => <option key={`${item.provider}:${item.value}`} value={`${item.provider}:${item.value}`}>{item.label}</option>)}
              </select>
            </label>
          )}
        </fieldset>
        <div className="meme-studio-actions">
          <button className="btn-gen" type="button" disabled={busy || checkingAccount || uploading.some(Boolean) || (preferReference && creditState !== 'known') || !model || !prompt.trim()} onClick={generate}>
            <Sparkles size={17} aria-hidden="true" /> {checkingAccount ? text('Checking account…', '登录状态检查中…') : busy ? liveLabel(text('Generating…', '生成中…')) : text('Generate video', '生成视频')}
          </button>
          <p className="credits" data-state={creditState} aria-live="polite">
            {creditState === 'known' ? <>{text(`${costCredits} credits per generation`, `本次生成需要 ${costCredits} 积分`)}{user && ` · ${text('Balance', '余额')} ${user.credits?.remainingCredits ?? 0}`}</>
              : creditState === 'pending' ? text('Calculating credits…', '积分计算中…') : text('Credit pricing is unavailable.', '积分价格暂不可用。')}
          </p>
          {busy && stage && <div className="gen-progress" role="status"><div className="gp-row"><span>{liveLabel(stageLabel)}</span><b>{Math.round(progress)}%</b></div><Progress value={progress} /></div>}
          {error && <p role="alert" className="error">{error}</p>}
          <div className="result-actions">
            <Link className="btn btn-outline" href="/activity/ai-tasks">{text('Generation history', '生成记录')}</Link>
            <Link className="btn btn-outline" href="/pricing">{text('Get credits', '购买积分')}</Link>
          </div>
          {configs.debug_show_request_payload === 'true' && (
            <details className="meme-studio-debug">
              <summary>{text('Debug request payload', '调试请求参数')}</summary>
              <pre>{JSON.stringify(buildPayload(images.slice(0, slotCount).filter(Boolean) as string[]), null, 2)}</pre>
            </details>
          )}
        </div>
      </div>
      <div className="meme-studio-preview">
        <div className="meme-studio-preview-title" data-preview={!result || undefined}>
          {embedded ? <h2>{title}</h2> : <DialogTitle>{title}</DialogTitle>}
          <span>{result ? text('Your result', '生成结果') : text('Template preview', '模板预览')}</span>
        </div>
        {sampleRail}
        <div className="gp-video">
          {result ? (
            <video
              key={result}
              src={result}
              controls
              playsInline
              preload="metadata"
              aria-label={text('Generated video', '生成的视频')}
            />
          ) : activePreviewVideo ? (
            <LazyVideo key={activePreviewVideo} src={activePreviewVideo} poster={activePoster ?? undefined} priority controls sound={previewStartsUnmuted} startUnmuted={previewStartsUnmuted} ariaLabel={title} />
          ) : <div className="meme-studio-placeholder">{text('Preview coming soon', '预览即将提供')}</div>}
        </div>
        {result && <div className="result-actions"><button className="btn btn-primary" disabled={downloading} onClick={download}><Download size={16} />{text('Download', '下载视频')}</button></div>}
        {result && shareTaskId && <VideoShareBar taskId={shareTaskId} templateFamily={template.family} page="result" />}
      </div>
    </div>
  );
  const starter = (
    <StarterPackDialog
      open={showStarterPack}
      onOpenChange={setShowStarterPack}
      costCredits={costCredits}
      balance={user?.credits?.remainingCredits ?? 0}
    />
  );
  // Image pre-flight warning dialog — must be defined before the embedded
  // early-return below, otherwise the embedded generator (landing pages)
  // never renders it and a rejected photo looks like a dead Generate button.
  const imageWarnDialog = (
    <Dialog open={imageWarnOpen} onOpenChange={setImageWarnOpen}>
      <DialogContent className="reference-dialog" style={{ maxWidth: 420 }}>
        <DialogDescription className="sr-only">{text('A photo needs a small tweak', '照片需要小小调整')}</DialogDescription>
        <DialogTitle>{text('A quick photo tweak', '照片需要小小调整')}</DialogTitle>
        <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'grid', gap: 10 }}>
          {imageIssues.map(({ slot, issues }) => issues.map((issue) => (
            <li key={`${slot}-${issue.kind}`} style={{ fontSize: 14, lineHeight: 1.55, background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)', borderRadius: 10, padding: '10px 12px' }}>
              {issue.kind === 'too_small'
                ? text(`Photo ${slot} is too small (${issue.width}×${issue.height}) — try one of 300×300 or larger.`, `第 ${slot} 张照片太小啦（${issue.width}×${issue.height}），换张 300×300 以上的吧。`)
                : text(`Photo ${slot} is too stretched (ratio ${formatRatio(issue.width, issue.height)}) — keep it between 1:2.5 and 2.5:1.`, `第 ${slot} 张照片太长或太宽啦，比例调到 1:2.5 ~ 2.5:1 就好。`)}
            </li>
          )))}
        </ul>
        <p style={{ fontSize: 14, margin: '14px 0 0' }}>{text('Swap the photo and try again.', '换张照片再试试～')}</p>
        <button className="btn btn-primary" style={{ marginTop: 14, width: '100%' }} onClick={() => setImageWarnOpen(false)}>
          {text('Got it', '知道了')}
        </button>
      </DialogContent>
    </Dialog>
  );
  if (embedded) return <><div id="generator" className="reference-dialog reference-embed">{panel}</div>{starter}{imageWarnDialog}</>;
  return <><Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="reference-dialog"><DialogDescription className="sr-only">{text('Create a video from your reference photos', '上传参考照片生成视频')}</DialogDescription>{panel}</DialogContent></Dialog>{starter}{imageWarnDialog}</>;
}
