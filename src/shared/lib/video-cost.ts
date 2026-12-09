export const VIDEO_COST_DEFAULTS = {
  '480p:8': 7,
  '480p:12': 12,
  '480p:15': 14,
  '480p:30': 28,
  '720p:8': 10,
  '720p:12': 14,
  '720p:15': 18,
  '720p:30': 36,
  '1080p:8': 14,
  '1080p:12': 18,
  '1080p:15': 22,
  '1080p:30': 44,
} as const;

export type VideoResolution = '480p' | '720p' | '1080p';
export type VideoDuration = 8 | 12 | 15 | 30;

export function getVideoGenerationCost(
  resolution: string | undefined,
  duration: number | string | undefined,
  configs?: Record<string, unknown>
): number {
  const r = resolution === undefined ? '720p' : resolution;
  if (!['480p', '720p', '1080p'].includes(r)) throw new Error('Unsupported video resolution');
  const d = duration === undefined ? 8 : Number(duration);
  if (!Number.isInteger(d) || d < 2 || d > 60) throw new Error('Unsupported video duration');
  // Bill by duration tier: clips are rounded UP to the next billing tier —
  // <=8s bills as 8s, 9-12s as 12s, 13-15s as 15s and anything longer as 30s.
  const tier = d <= 8 ? 8 : d <= 12 ? 12 : d <= 15 ? 15 : 30;
  const key = `${r}:${tier}` as keyof typeof VIDEO_COST_DEFAULTS;
  const configured = Number(configs?.[`video_cost_${r}_${tier}`]);
  return Number.isSafeInteger(configured) && configured > 0 ? configured : VIDEO_COST_DEFAULTS[key];
}

/**
 * Whether a settings payload carries at least one rate the pricers above read.
 *
 * The generators quote a price before the user spends anything, and every rate
 * they use lives in the site settings: `video_cost_{resolution}_{tier}` for the
 * tier table (relay models included) or one of the `*credits_per_second*` keys
 * for the fal models. A payload without any of those is either truncated or
 * still empty, and the pricers would then answer with their built-in defaults -
 * a price the server may not agree with. Callers should show no figure at all
 * in that case rather than quote a fallback.
 */
export function hasVideoPricingConfig(configs?: Record<string, unknown>) {
  if (!configs) return false;
  return Object.keys(configs).some((k) => k.startsWith('video_cost_') || k.includes('credits_per_second'));
}

/**
 * Credit table shown on the homepage / pricing page. Computed with the Wan
 * 3.0 Reference billing formula. The displayed rate and video quote both use
 * the same configured rate per output second. Reference footage is free.
 */
export function getVideoCostTable(configs?: Record<string, unknown>) {
  return (Object.keys(FAL_WAN_REFERENCE_RATES) as VideoResolution[]).map((resolution) => ({
    resolution,
    rate: getWanVideoRate(resolution, configs),
    costs: ([8, 12, 15, 30] as const).map((duration) => ({ duration, credits: getFalWanReferenceVideoCost(resolution, duration, configs) })),
  }));
}

/**
 * Per-second billing for task-relay models with free duration (e.g.
 * gemini-omni-1.1-flash: 3-10s, 360p/720p/1080p). Derives the unit price from
 * the configured 8-second tier of the nearest resolution and scales linearly,
 * rounding up so short clips are never undercharged.
 */
export function getOmniVideoCost(
  resolution: string | undefined,
  duration: number | string | undefined,
  configs?: Record<string, unknown>
): number {
  const tier = ({ '360p': '480p', '720p': '720p', '1080p': '1080p' } as Record<string, string>)[resolution || '720p'];
  if (!tier) throw new Error('Unsupported video resolution');
  const d = Number(duration || 8);
  if (!Number.isInteger(d) || d < 3 || d > 10) throw new Error('Unsupported video duration');
  const unitPrice = getVideoGenerationCost(tier, 8, configs) / 8;
  return Math.max(1, Math.ceil(unitPrice * d));
}

/**
 * Per-second billing for the fal.ai Kling O3 Pro Reference video-to-video
 * model. The upstream price is $0.168/s — at the default 12 credits/USD rate
 * that is 2.016 credits/s. Admins can override the per-second credits via
 * `fal_kling_reference_credits_per_second`. Durations follow the upstream
 * schema: whole seconds from 3 to 15. Total cost rounds up so short clips
 * are never undercharged.
 */
export const FAL_REFERENCE_VIDEO_MODEL = 'fal-ai/kling-video/o3/pro/video-to-video/reference';

export function getFalReferenceVideoCost(
  duration: number | string | undefined,
  configs?: Record<string, unknown>
): number {
  const d = Number(duration);
  if (!Number.isInteger(d) || d < 3 || d > 15) throw new Error('Unsupported video duration');
  const configured = Number(configs?.[`fal_kling_reference_credits_per_second`]);
  const unitPrice = Number.isFinite(configured) && configured > 0 ? configured : 2.016;
  return Math.max(1, Math.ceil(unitPrice * d));
}

/**
 * Per-second billing for the fal.ai Wan 3.0 Reference-to-Video model.
 * Billed by OUTPUT seconds only — the reference video is not charged to
 * users (the upstream input-second cost is absorbed by the admin, who
 * prices it into the per-second rates). The standard rates are 4, 5, and
 * 6 credits/s for 480p, 720p, and 1080p, with optional admin overrides.
 * Durations follow the upstream schema: whole seconds from 2 to 30.
 */
export const FAL_WAN_REFERENCE_VIDEO_MODEL = 'alibaba/wan-3.0/reference-to-video';
const FAL_WAN_REFERENCE_RATES: Record<VideoResolution, number> = {
  '480p': 4,
  '720p': 5,
  '1080p': 6,
};

function getWanVideoRate(resolution: VideoResolution, configs?: Record<string, unknown>) {
  const configured = Number(configs?.[`fal_wan_reference_credits_per_second_${resolution}`]);
  return Number.isFinite(configured) && configured > 0 ? configured : FAL_WAN_REFERENCE_RATES[resolution];
}

export function getFalWanReferenceVideoCost(
  resolution: string | undefined,
  duration: number | string | undefined,
  configs?: Record<string, unknown>
): number {
  const tier = resolution === '480p' || resolution === '1080p' ? resolution : '720p';
  const seconds = Number(duration);
  if (!Number.isInteger(seconds) || seconds < 2 || seconds > 30) throw new Error('Unsupported video duration');
  return Math.max(1, Math.ceil(getWanVideoRate(tier, configs) * seconds));
}

/**
 * Per-second billing for the fal.ai Kling v4 Reference-to-Video model.
 * Billed by OUTPUT seconds only — the reference video input seconds are
 * absorbed by the admin, who prices them into the per-second rates (same
 * convention as the Wan 3.0 Reference billing). Upstream price with a video
 * reference is $0.094/s at 720p and $0.141/s at 1080p, billed on input plus
 * output with a minimum of 2× the output seconds — so the effective minimum
 * per output second is $0.188 (720p) / $0.282 (1080p). At the default
 * 12 credits/USD rate that is 2.256 / 3.384 credits/s. There is no 480p
 * tier on this endpoint. Admins can override via
 * `fal_kling_v4_reference_credits_per_second_{720p|1080p}`.
 * Durations: whole seconds 3-30 (dialog caps at 15).
 */
const FAL_KLING_V4_REFERENCE_RATES: Record<string, number> = { '720p': 2.256, '1080p': 3.384 };

export function getFalKlingV4VideoCost(
  resolution: string | undefined,
  duration: number | string | undefined,
  configs?: Record<string, unknown>
): number {
  const r = ['720p', '1080p'].includes(resolution || '') ? resolution! : '720p';
  const d = Number(duration);
  if (!Number.isInteger(d) || d < 3 || d > 30) throw new Error('Unsupported video duration');
  const rateConfigured = Number(configs?.[`fal_kling_v4_reference_credits_per_second_${r}`]);
  const unitPrice = Number.isFinite(rateConfigured) && rateConfigured > 0 ? rateConfigured : FAL_KLING_V4_REFERENCE_RATES[r];
  return Math.max(1, Math.ceil(unitPrice * d));
}

/**
 * Per-second billing for the fal.ai Happy Wan Reference-to-Video model.
 * Billed by OUTPUT seconds only — upstream charges input reference video
 * seconds in addition to output seconds ($0.05/s at 480p, $0.10/s at 720p,
 * $0.20/s at 1080p, so a clip with a reference of the same length costs
 * double), and the admin absorbs the input seconds by pricing them into the
 * per-second rate (same convention as the Kling v4 / Wan 3.0 billing). At
 * the default 12 credits/USD rate that is 1.2 / 2.4 / 4.8 credits/s for
 * 720p/1080p tiers (480p tier not exposed — same tiers as Kling v4). Admins
 * can override via `fal_happy_wan_reference_credits_per_second_{720p|1080p}`.
 * Durations: whole seconds 2-15 (dialog offers 5/10/15).
 */
const FAL_HAPPY_WAN_REFERENCE_RATES: Record<string, number> = { '720p': 2.4, '1080p': 4.8 };

export function getFalHappyWanVideoCost(
  resolution: string | undefined,
  duration: number | string | undefined,
  configs?: Record<string, unknown>
): number {
  const r = resolution === '1080p' ? '1080p' : '720p';
  const d = Number(duration);
  if (!Number.isInteger(d) || d < 2 || d > 15) throw new Error('Unsupported video duration');
  const rateConfigured = Number(configs?.[`fal_happy_wan_reference_credits_per_second_${r}`]);
  const unitPrice = Number.isFinite(rateConfigured) && rateConfigured > 0 ? rateConfigured : FAL_HAPPY_WAN_REFERENCE_RATES[r];
  return Math.max(1, Math.ceil(unitPrice * d));
}
