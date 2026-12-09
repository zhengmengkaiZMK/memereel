import { cookies } from 'next/headers';

import { getUserInfo } from '@/shared/models/user';
import {
  findShareById,
  hasShareEvent,
  latestPaidOrder,
  recordShareEvent,
} from '@/shared/models/video-share';
import { respData, respErr } from '@/shared/lib/resp';
import {
  createShareId,
  decodeShareCookie,
  detectDevice,
  detectInAppBrowser,
  encodeShareCookie,
  firstTouchCookie,
  isShareEvent,
  isShareId,
  normalizeChannel,
  SHARE_COOKIE,
  type ShareEventName,
} from '@/shared/lib/video-share';

export const dynamic = 'force-dynamic';

const PUBLIC_EVENTS = new Set<ShareEventName>([
  'share_click',
  'share_page_view',
  'share_video_play',
  'share_download_click',
  'share_cta_click',
]);

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    if (!isShareEvent(body.event)) return respErr('invalid event');
    const jar = await cookies();
    const existing = jar.get(SHARE_COOKIE)?.value;
    const attribution = decodeShareCookie(existing);
    const user = await getUserInfo().catch(() => null);
    const userAgent = request.headers.get('user-agent') || '';

    if (body.event === 'signup_from_share' || body.event === 'purchase_from_share') {
      if (!user || !attribution) return respData({ recorded: false });
      if (body.event === 'signup_from_share') {
        const created = user.createdAt ? new Date(user.createdAt).getTime() : 0;
        if (!created || created + 5 * 60 * 1000 < attribution.seenAt) return respData({ recorded: false });
        if (await hasShareEvent(attribution.shareId, 'signup_from_share', attribution.visitorId)) {
          return respData({ recorded: false });
        }
        await recordShareEvent({
          shareId: attribution.shareId,
          event: 'signup_from_share',
          channel: attribution.channel,
          visitorId: attribution.visitorId,
          userId: user.id,
        });
        return respData({ recorded: true });
      }
      const order = await latestPaidOrder(user.id, new Date(attribution.seenAt));
      if (!order?.orderNo) return respData({ recorded: false });
      const page = `order:${order.orderNo}`;
      if (await hasShareEvent(attribution.shareId, 'purchase_from_share', attribution.visitorId, page)) {
        return respData({ recorded: false });
      }
      await recordShareEvent({
        shareId: attribution.shareId,
        event: 'purchase_from_share',
        channel: attribution.channel,
        visitorId: attribution.visitorId,
        userId: user.id,
        amount: order.amount,
        page,
      });
      return respData({ recorded: true });
    }

    const shareId = typeof body.shareId === 'string' ? body.shareId : '';
    if (!isShareId(shareId) || !PUBLIC_EVENTS.has(body.event)) return respErr('invalid event');
    const share = await findShareById(shareId);
    if (!share || !share.enabled) return respErr('share not found');
    const channel = normalizeChannel(body.channel);
    const visitorId = attribution?.visitorId || createShareId();
    await recordShareEvent({
      shareId,
      event: body.event,
      channel,
      visitorId,
      userId: user?.id || '',
      templateId: share.templateId,
      page: body.page === 'result' ? 'result' : 'share',
      device: detectDevice(userAgent),
      inApp: detectInAppBrowser(userAgent),
      referrer: request.headers.get('referer') || '',
    });

    if (body.event === 'share_page_view') {
      const chosen = firstTouchCookie(existing, {
        visitorId,
        shareId,
        channel,
        seenAt: Date.now(),
      });
      if (encodeShareCookie(chosen) !== existing) {
        jar.set(SHARE_COOKIE, encodeShareCookie(chosen), {
          path: '/',
          maxAge: 30 * 24 * 60 * 60,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
        });
      }
    }
    return respData({ recorded: true, visitorId });
  } catch (error) {
    console.log('share event failed', error);
    return respErr('unable to record');
  }
}
