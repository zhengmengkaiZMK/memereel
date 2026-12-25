import { getCloudflareContext } from '@opennextjs/cloudflare';

import { PERMISSIONS } from '@/core/rbac';
import { falVideoResponse } from '@/extensions/ai/fal-video-cdn';
import { isCloudflareWorker } from '@/shared/lib/env';
import { findAITaskById } from '@/shared/models/ai_task';
import { getAllConfigs } from '@/shared/models/config';
import { getUserInfo } from '@/shared/models/user';
import {
  falVideoFiles,
  isFalVideoTask,
  serveLocalFalVideo,
  writeLocalFalVideo,
} from '@/shared/services/private-fal-videos';
import { hasAllPermissions } from '@/shared/services/rbac';

export const dynamic = 'force-dynamic';

function scheduleArchive(task: Promise<unknown>) {
  if (isCloudflareWorker) {
    try {
      getCloudflareContext().ctx.waitUntil(task.catch(() => undefined));
      return;
    } catch {
      // fall through
    }
  }
  void task.catch(() => undefined);
}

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

  const indexNum = Number(index);
  const url = falVideoFiles(task)[indexNum];
  if (!url) return empty(404);

  // Serve the archived copy from our own R2 when present — fal deletes its
  // CDN files shortly after generation, so the archive is the durable source.
  const local = await serveLocalFalVideo(request, task.id, indexNum);
  if (local) return local;

  const { fal_api_key: apiKey } = await getAllConfigs(true);
  if (!apiKey) return empty(503);

  try {
    const head = request.method === 'HEAD';
    // An open-ended "bytes=0-" is the first player request and the download.
    // Ask Fal for the whole file and answer 200. A real seek still uses 206.
    const range = request.headers.get('Range');
    const partial =
      !!range && range !== 'bytes=0-' && /^bytes=(?:\d+-\d*|-\d+)$/.test(range);
    const upstream = await falVideoResponse(new URL(url), apiKey, {
      method: head ? 'HEAD' : 'GET',
      range: request.headers.has('If-Range') || !partial ? null : range,
    });
    const headers = new Headers(privateHeaders);
    if (upstream.status === 416) {
      const unsatisfied = upstream.headers.get('Content-Range');
      if (unsatisfied) headers.set('Content-Range', unsatisfied);
      await upstream.body?.cancel();
      return new Response(null, { status: 416, headers });
    }
    if (!upstream.ok) {
      await upstream.body?.cancel();
      console.error(
        `[fal-video] upstream ${upstream.status} for task ${id} from ${new URL(url).host}`
      );
      return empty(upstream.status === 404 ? 404 : 502);
    }

    const reported = upstream.headers.get('Content-Type') || '';
    const contentType = reported.startsWith('video/')
      ? reported.split(';')[0]
      : 'video/mp4';
    if (
      reported &&
      !reported.startsWith('video/') &&
      !reported.startsWith('application/octet-stream') &&
      !reported.startsWith('binary/octet-stream')
    ) {
      await upstream.body?.cancel();
      return empty(502);
    }
    headers.set('Content-Type', contentType);
    headers.set('Accept-Ranges', 'bytes');
    if (head) {
      const length = upstream.headers.get('Content-Length');
      if (length) headers.set('Content-Length', length);
      await upstream.body?.cancel();
      return new Response(null, { status: 200, headers });
    }

    // Buffer the clip and set the length from the bytes we actually return.
    // Forwarding Fal's Content-Length with a decompressed Worker stream
    // makes the player and the download both fail.
    const bytes = new Uint8Array(await upstream.arrayBuffer());
    headers.set('Content-Length', String(bytes.byteLength));
    if (upstream.status === 206) {
      const contentRange = upstream.headers.get('Content-Range');
      if (contentRange) headers.set('Content-Range', contentRange);
      return new Response(bytes, { status: 206, headers });
    }
    // Full-body response: archive the clip into our own R2 in the background so
    // the player receives the video immediately without waiting for the R2 PUT.
    // Partial (206) responses must never overwrite the archive.
    scheduleArchive(writeLocalFalVideo(task.id, indexNum, bytes));
    return new Response(bytes, { status: 200, headers });
  } catch (error) {
    console.error(
      `[fal-video] proxy exception for task ${id}:`,
      error instanceof Error ? error.message : error
    );
    return empty(502);
  }
}

export { handle as GET, handle as HEAD };
