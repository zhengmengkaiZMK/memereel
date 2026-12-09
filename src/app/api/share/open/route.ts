import { findAITaskById } from '@/shared/models/ai_task';
import { getUserInfo } from '@/shared/models/user';
import { ensureVideoShare, setShareEnabled } from '@/shared/models/video-share';
import { respData, respErr } from '@/shared/lib/resp';
import { shareCopy, sharePageUrl, templateFromFamily } from '@/shared/lib/video-share';
import { CANONICAL_SITE_ORIGIN } from '@/config/site-url';

export const dynamic = 'force-dynamic';

function originOf(request: Request) {
  const host = request.headers.get('host') || '';
  if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) {
    return `http://${host}`;
  }
  return CANONICAL_SITE_ORIGIN;
}

export async function POST(request: Request) {
  try {
    const user = await getUserInfo();
    if (!user) return respErr('no auth, please sign in');
    const body = await request.json().catch(() => ({}));
    const taskId = typeof body.taskId === 'string' ? body.taskId : '';
    if (!/^[a-z0-9_-]{8,80}$/i.test(taskId)) return respErr('invalid task');
    const task = await findAITaskById(taskId);
    if (!task || task.userId !== user.id || task.deletedAt) return respErr('task not found');
    const hint = typeof body.templateFamily === 'string' ? body.templateFamily : '';
    const share = await ensureVideoShare(task, hint);
    if (!share) return respErr('this video cannot be shared yet');
    if (typeof body.enabled === 'boolean') {
      const updated = await setShareEnabled(share.id, user.id, body.enabled);
      if (!updated || updated.userId !== user.id) return respErr('task not found');
      return respData(payload(request, updated));
    }
    return respData(payload(request, share));
  } catch (error) {
    console.log('open video share failed', error);
    return respErr('unable to open sharing');
  }
}

function payload(request: Request, share: { id: string; enabled: boolean; templateName: string; templateId: string; templateSlug: string; aspectRatio: string }) {
  const origin = originOf(request);
  const template = templateFromFamily(share.templateId.replaceAll('-', '_'));
  return {
    shareId: share.id,
    enabled: share.enabled,
    templateName: share.templateName,
    copy: shareCopy(share.templateName),
    url: sharePageUrl(origin, share.id),
    makePath: template?.path || '/templates',
    aspectRatio: share.aspectRatio,
  };
}
