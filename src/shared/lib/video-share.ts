import catalog from '@/config/locale/messages/en/memeCatalog.json';

import { templateSlugs, type TemplateId } from '@/shared/blocks/memereel/catalog';
import { detectDevice, detectInAppBrowser, SHARE_COOKIE } from '@/shared/lib/share-browser';

export { detectDevice, detectInAppBrowser, SHARE_COOKIE };

export const SHARE_COOKIE_DAYS = 30;

export const SHARE_CHANNELS = ['cp', 'sms', 'more', 'img', 'wa', 'x', 'fb', 'th', 'dl'] as const;
export type ShareChannel = (typeof SHARE_CHANNELS)[number];

export const REPORT_CHANNELS = ['cp', 'sms', 'more', 'img', 'wa', 'x', 'fb', 'th', 'direct'] as const;
export type ReportChannel = (typeof REPORT_CHANNELS)[number];

export const SHARE_EVENTS = [
  'share_click',
  'share_page_view',
  'share_video_play',
  'share_download_click',
  'share_cta_click',
  'signup_from_share',
  'generate_from_share',
  'purchase_from_share',
] as const;
export type ShareEventName = (typeof SHARE_EVENTS)[number];

const SHARE_ID_ALPHABET = 'abcdefghijkmnopqrstuvwxyz23456789';
const COPY_TEMPLATE =
  'I turned my own photo into a {template_name} meme video 😂 Now make your own version with your photo 👇';

export function createShareId() {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => SHARE_ID_ALPHABET[byte % SHARE_ID_ALPHABET.length]).join('');
}

export function isShareId(value: string) {
  return /^[a-z2-9]{10,12}$/.test(value);
}

export function normalizeChannel(value: unknown): ReportChannel {
  const raw = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (raw === 'dl') return 'direct';
  return (REPORT_CHANNELS as readonly string[]).includes(raw) ? (raw as ReportChannel) : 'direct';
}

export function isShareEvent(value: unknown): value is ShareEventName {
  return typeof value === 'string' && (SHARE_EVENTS as readonly string[]).includes(value);
}

export function templateFromFamily(family: string) {
  const id = family.trim().replaceAll('_', '-');
  const slug = `${id}-ai-template`;
  if (!(templateSlugs as readonly string[]).includes(slug)) return null;
  const items = catalog.items as Record<string, { name?: string }>;
  const name = items[id]?.name?.trim() || id;
  return { id: id as TemplateId, slug, name, path: `/templates/${slug}` };
}

export function shareCopy(templateName: string) {
  const name = templateName.trim() || 'meme';
  return COPY_TEMPLATE.replaceAll('{template_name}', name).replaceAll('{brand}', 'MemeReel');
}

export function sharePageUrl(origin: string, shareId: string, channel?: string) {
  const url = new URL(`/v/${shareId}`, origin.endsWith('/') ? origin : `${origin}/`);
  if (channel && channel !== 'direct') url.searchParams.set('s', channel);
  return url.toString();
}

export type ShareAttribution = {
  visitorId: string;
  shareId: string;
  channel: ReportChannel;
  seenAt: number;
};

export function encodeShareCookie(value: ShareAttribution) {
  return `v1.${value.visitorId}.${value.shareId}.${value.channel}.${value.seenAt}`;
}

export function decodeShareCookie(raw: string | undefined | null, now = Date.now()): ShareAttribution | null {
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 5 || parts[0] !== 'v1') return null;
  const [, visitorId, shareId, channel, seen] = parts;
  const seenAt = Number(seen);
  if (!/^[a-z0-9]{12,24}$/.test(visitorId) || !isShareId(shareId) || !Number.isFinite(seenAt)) return null;
  if (now - seenAt > SHARE_COOKIE_DAYS * 24 * 60 * 60 * 1000 || seenAt > now + 60_000) return null;
  return { visitorId, shareId, channel: normalizeChannel(channel), seenAt };
}

export function firstTouchCookie(existing: string | undefined | null, next: ShareAttribution, now = Date.now()) {
  const current = decodeShareCookie(existing, now);
  return current ?? next;
}

export type ShareStatEvent = {
  event: string;
  channel: string;
  visitorId: string;
  userId: string;
  shareId: string;
  templateId: string;
  createdAt: number;
  credits: number;
  amount: number;
  page: string;
};

export type ChannelStats = {
  channel: string;
  clicks: number;
  views: number;
  visitors: number;
  plays: number;
  downloads: number;
  ctas: number;
  signups: number;
  generates: number;
  purchases: number;
  revenueCents: number;
  viewToCta: number | null;
  ctaToGenerate: number | null;
};

function blank(channel: string): ChannelStats & { visitorKeys: Set<string> } {
  return {
    channel,
    clicks: 0,
    views: 0,
    visitors: 0,
    plays: 0,
    downloads: 0,
    ctas: 0,
    signups: 0,
    generates: 0,
    purchases: 0,
    revenueCents: 0,
    viewToCta: null,
    ctaToGenerate: null,
    visitorKeys: new Set(),
  };
}

function absorb(row: ReturnType<typeof blank>, event: ShareStatEvent) {
  if (event.event === 'share_click') row.clicks += 1;
  if (event.event === 'share_page_view') {
    row.views += 1;
    if (event.visitorId) row.visitorKeys.add(event.visitorId);
  }
  if (event.event === 'share_video_play') row.plays += 1;
  if (event.event === 'share_download_click') row.downloads += 1;
  if (event.event === 'share_cta_click') row.ctas += 1;
  if (event.event === 'signup_from_share') row.signups += 1;
  if (event.event === 'generate_from_share') row.generates += 1;
  if (event.event === 'purchase_from_share') {
    row.purchases += 1;
    row.revenueCents += event.amount;
  }
}

function finish(row: ReturnType<typeof blank>): ChannelStats {
  const visitors = row.visitorKeys.size;
  return {
    channel: row.channel,
    clicks: row.clicks,
    views: row.views,
    visitors,
    plays: row.plays,
    downloads: row.downloads,
    ctas: row.ctas,
    signups: row.signups,
    generates: row.generates,
    purchases: row.purchases,
    revenueCents: row.revenueCents,
    viewToCta: visitors ? row.ctas / visitors : null,
    ctaToGenerate: row.ctas ? row.generates / row.ctas : null,
  };
}

export function summarizeShareEvents(events: ShareStatEvent[]) {
  const buckets = new Map<string, ReturnType<typeof blank>>();
  const total = blank('total');
  for (const channel of REPORT_CHANNELS) buckets.set(channel, blank(channel));
  for (const event of events) {
    const channel = normalizeChannel(event.channel);
    const row = buckets.get(channel) ?? buckets.get('direct')!;
    absorb(row, event);
    absorb(total, event);
  }
  const rows = [...buckets.values()].map(finish);
  return { rows, total: finish(total) };
}

export function shareGrowth(events: ShareStatEvent[], successfulUsers: number) {
  const sharers = new Set(events.filter((event) => event.event === 'share_click' && event.userId).map((event) => event.userId));
  const sharedVideos = new Set(events.filter((event) => event.event === 'share_click').map((event) => event.shareId));
  const visitors = new Set(events.filter((event) => event.event === 'share_page_view' && event.visitorId).map((event) => event.visitorId));
  const generates = events.filter((event) => event.event === 'generate_from_share').length;
  return {
    shareRate: successfulUsers ? sharers.size / successfulUsers : null,
    visitorsPerShare: sharedVideos.size ? visitors.size / sharedVideos.size : null,
    visitorToGenerate: visitors.size ? generates / visitors.size : null,
    kFactor: sharedVideos.size ? generates / sharedVideos.size : null,
  };
}

export function dailyShareSeries(events: ShareStatEvent[]) {
  const days = new Map<string, { day: string; clicks: number; visitors: Set<string>; ctas: number }>();
  for (const event of events) {
    const day = new Date(event.createdAt).toISOString().slice(0, 10);
    const row = days.get(day) ?? { day, clicks: 0, visitors: new Set<string>(), ctas: 0 };
    if (event.event === 'share_click') row.clicks += 1;
    if (event.event === 'share_page_view' && event.visitorId) row.visitors.add(event.visitorId);
    if (event.event === 'share_cta_click') row.ctas += 1;
    days.set(day, row);
  }
  return [...days.values()]
    .sort((a, b) => a.day.localeCompare(b.day))
    .map((row) => ({ day: row.day, clicks: row.clicks, visitors: row.visitors.size, ctas: row.ctas }));
}

export function templateShareRows(events: ShareStatEvent[]) {
  const groups = new Map<string, ShareStatEvent[]>();
  for (const event of events) {
    const key = event.templateId || 'unknown';
    groups.set(key, [...(groups.get(key) ?? []), event]);
  }
  return [...groups.entries()]
    .map(([templateId, rows]) => {
      const summary = summarizeShareEvents(rows).total;
      return {
        templateId,
        clicks: summary.clicks,
        visitors: summary.visitors,
        ctas: summary.ctas,
        generates: summary.generates,
      };
    })
    .sort((a, b) => b.visitors - a.visitors || b.clicks - a.clicks);
}

export function percent(value: number | null) {
  if (value == null || !Number.isFinite(value)) return '—';
  return `${Math.round(value * 1000) / 10}%`;
}
