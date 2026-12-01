import { PERMISSIONS } from '@/core/rbac';
import { falVideoResponse } from '@/extensions/ai/fal-video-cdn';
import { findAITaskById } from '@/shared/models/ai_task';
import { getAllConfigs } from '@/shared/models/config';
import { getUserInfo } from '@/shared/models/user';
import {
  falVideoFiles,
  isFalVideoTask,
} from '@/shared/services/private-fal-videos';
import { hasAllPermissions } from '@/shared/services/rbac';

export const dynamic = 'force-dynamic';

const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow, nosnippet',
};

async function handle(
  request: Request,
  { params }: { params: Promise<{ id: string; index: string }> }
) {
  const { id, index } = await params;
  const empty = (status: number) =>
    new Response(null, { status, headers: privateHeaders });
  if (!/^[a-z0-9_-]{1,80}$/i.test(id) || !/^\d{1,4}$/.test(index))
    return empty(404);

  const user = await getUserInfo();
  if (!user) return empty(401);

  const task = await findAITaskById(id);
  if (
    !task ||
    task.deletedAt ||
    !isFalVideoTask(task) ||
    task.status !== 'success'
  ) {
    return empty(404);
  }

  if (task.userId !== user.id) {
    const adminView = new URL(request.url).searchParams.get('admin') === '1';
    if (
      !adminView ||
      !(await hasAllPermissions(user.id, [
        PERMISSIONS.ADMIN_ACCESS,
        PERMISSIONS.AITASKS_READ,
      ]))
    ) {
      return empty(404);
    }
  }

  const url = falVideoFiles(task)[Number(index)];
  if (!url) return empty(404);
  const { fal_api_key: apiKey } = await getAllConfigs();
  if (!apiKey) return empty(503);

  try {
    const head = request.method === 'HEAD';
    const upstream = await falVideoResponse(new URL(url), apiKey, {
      method: head ? 'HEAD' : 'GET',
      range: request.headers.has('If-Range')
        ? null
        : request.headers.get('Range'),
    });
    const headers = new Headers(privateHeaders);
    if (upstream.status === 416) {
      const range = upstream.headers.get('Content-Range');
      if (range) headers.set('Content-Range', range);
      await upstream.body?.cancel();
      return new Response(null, { status: 416, headers });
    }
    if (!upstream.ok) {
      await upstream.body?.cancel();
      return empty(upstream.status === 404 ? 404 : 502);
    }

    const contentType = upstream.headers.get('Content-Type');
    if (!contentType?.startsWith('video/')) {
      await upstream.body?.cancel();
      return empty(502);
    }
    headers.set('Content-Type', contentType);
    for (const name of ['Accept-Ranges', 'Content-Length', 'Content-Range']) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(head ? null : upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch {
    return empty(502);
  }
}

export { handle as GET, handle as HEAD };
