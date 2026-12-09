import { and, desc, eq, gte, lte, sql } from 'drizzle-orm';

import { db } from '@/core/db';
import { aiTask, order, shareEvent, videoShare } from '@/config/db/schema';
import { getUuid } from '@/shared/lib/hash';
import {
  createShareId,
  decodeShareCookie,
  encodeShareCookie,
  firstTouchCookie,
  isShareEvent,
  normalizeChannel,
  SHARE_COOKIE,
  SHARE_COOKIE_DAYS,
  templateFromFamily,
  type ShareAttribution,
  type ShareEventName,
  type ShareStatEvent,
} from '@/shared/lib/video-share';

type ShareTask = {
  id: string;
  userId: string;
  mediaType: string;
  status: string;
  options: string | null;
  deletedAt?: Date | null;
};

function familyFromOptions(options: string | null) {
  try {
    const parsed = JSON.parse(options || '{}') as { template_family?: unknown; aspect_ratio?: unknown };
    return {
      family: typeof parsed.template_family === 'string' ? parsed.template_family : '',
      aspect: typeof parsed.aspect_ratio === 'string' ? parsed.aspect_ratio : '',
    };
  } catch {
    return { family: '', aspect: '' };
  }
}

export async function ensureVideoShare(task: ShareTask, templateHint?: string) {
  if (task.mediaType !== 'video' || task.status !== 'success' || task.deletedAt) return null;
  const [existing] = await db().select().from(videoShare).where(eq(videoShare.taskId, task.id)).limit(1);
  if (existing) {
    const hinted = templateFromFamily(templateHint || '');
    if (hinted && !existing.templateId) {
      await db()
        .update(videoShare)
        .set({
          templateId: hinted.id,
          templateName: hinted.name,
          templateSlug: hinted.slug,
          updatedAt: new Date(),
        })
        .where(eq(videoShare.id, existing.id));
      return { ...existing, templateId: hinted.id, templateName: hinted.name, templateSlug: hinted.slug };
    }
    return existing;
  }

  const stored = familyFromOptions(task.options);
  const family = stored.family || templateHint || '';
  const template = templateFromFamily(family);
  const now = new Date();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const id = createShareId();
    try {
      await db().insert(videoShare).values({
        id,
        taskId: task.id,
        userId: task.userId,
        templateId: template?.id || '',
        templateName: template?.name || 'meme',
        templateSlug: template?.slug || '',
        aspectRatio: stored.aspect,
        enabled: true,
        createdAt: now,
        updatedAt: now,
      });
      const [created] = await db().select().from(videoShare).where(eq(videoShare.taskId, task.id)).limit(1);
      return created ?? null;
    } catch (error) {
      const [winner] = await db().select().from(videoShare).where(eq(videoShare.taskId, task.id)).limit(1);
      if (winner) return winner;
      if (attempt === 2) throw error;
    }
  }
  return null;
}

export async function findShareById(id: string) {
  const [row] = await db().select().from(videoShare).where(eq(videoShare.id, id)).limit(1);
  return row ?? null;
}

export async function setShareEnabled(id: string, userId: string, enabled: boolean) {
  await db()
    .update(videoShare)
    .set({ enabled, updatedAt: new Date() })
    .where(and(eq(videoShare.id, id), eq(videoShare.userId, userId)));
  return findShareById(id);
}

export async function recordShareEvent(input: {
  shareId: string;
  event: ShareEventName;
  channel?: string;
  visitorId?: string;
  userId?: string;
  templateId?: string;
  page?: string;
  device?: string;
  inApp?: boolean;
  referrer?: string;
  credits?: number;
  amount?: number;
}) {
  if (!isShareEvent(input.event)) return;
  await db().insert(shareEvent).values({
    id: getUuid(),
    shareId: input.shareId,
    event: input.event,
    channel: normalizeChannel(input.channel),
    visitorId: input.visitorId || '',
    userId: input.userId || '',
    templateId: input.templateId || '',
    page: (input.page || '').slice(0, 180),
    device: input.device === 'mobile' ? 'mobile' : input.device === 'desktop' ? 'desktop' : '',
    inApp: Boolean(input.inApp),
    referrer: (input.referrer || '').slice(0, 300),
    credits: Math.max(0, Math.round(input.credits || 0)),
    amount: Math.max(0, Math.round(input.amount || 0)),
    createdAt: new Date(),
  });
}

export function attributionFromCookie(raw: string | undefined) {
  return decodeShareCookie(raw);
}

export function shareCookieHeader(existing: string | undefined, next: ShareAttribution) {
  const chosen = firstTouchCookie(existing, next);
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${SHARE_COOKIE}=${encodeShareCookie(chosen)}; Path=/; Max-Age=${SHARE_COOKIE_DAYS * 24 * 60 * 60}; SameSite=Lax${secure}`;
}

export async function hasShareEvent(shareId: string, event: ShareEventName, visitorId: string, page = '') {
  const filters = [eq(shareEvent.shareId, shareId), eq(shareEvent.event, event), eq(shareEvent.visitorId, visitorId)];
  if (page) filters.push(eq(shareEvent.page, page));
  const [row] = await db().select({ id: shareEvent.id }).from(shareEvent).where(and(...filters)).limit(1);
  return Boolean(row);
}

export async function listShareEvents(from: Date, to: Date) {
  const rows = await db()
    .select()
    .from(shareEvent)
    .where(and(gte(shareEvent.createdAt, from), lte(shareEvent.createdAt, to)))
    .limit(20000);
  return rows.map((row: typeof shareEvent.$inferSelect): ShareStatEvent => ({
    event: row.event,
    channel: row.channel,
    visitorId: row.visitorId,
    userId: row.userId,
    shareId: row.shareId,
    templateId: row.templateId,
    createdAt: row.createdAt.getTime(),
    credits: row.credits,
    amount: row.amount,
    page: row.page,
  }));
}

export async function listEventsForShare(shareId: string) {
  const rows = await db().select().from(shareEvent).where(eq(shareEvent.shareId, shareId)).limit(5000);
  return rows.map((row: typeof shareEvent.$inferSelect): ShareStatEvent => ({
    event: row.event,
    channel: row.channel,
    visitorId: row.visitorId,
    userId: row.userId,
    shareId: row.shareId,
    templateId: row.templateId,
    createdAt: row.createdAt.getTime(),
    credits: row.credits,
    amount: row.amount,
    page: row.page,
  }));
}

export async function countSuccessfulVideoUsers(from: Date, to: Date) {
  const [row] = await db()
    .select({ total: sql<number>`count(distinct ${aiTask.userId})` })
    .from(aiTask)
    .where(and(
      eq(aiTask.mediaType, 'video'),
      eq(aiTask.status, 'success'),
      gte(aiTask.createdAt, from),
      lte(aiTask.createdAt, to),
    ));
  return Number(row?.total || 0);
}

export async function latestPaidOrder(userId: string, since: Date) {
  const [row] = await db()
    .select({ orderNo: order.orderNo, amount: order.amount, status: order.status })
    .from(order)
    .where(and(eq(order.userId, userId), eq(order.status, 'paid'), gte(order.paidAt, since)))
    .orderBy(desc(order.paidAt))
    .limit(1);
  return row ?? null;
}

export async function safeShareWork(work: () => Promise<void>) {
  try {
    await work();
  } catch (error) {
    console.log('video share hook failed', error instanceof Error ? error.message : error);
  }
}
