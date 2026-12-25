import { getCloudflareContext } from '@opennextjs/cloudflare';

import { falVideoResponse } from '@/extensions/ai/fal-video-cdn';
import { isCloudflareWorker } from '@/shared/lib/env';
import { findAITaskById } from '@/shared/models/ai_task';
import { getAllConfigs } from '@/shared/models/config';
import { findShareById } from '@/shared/models/video-share';
import {
  backfillLocalFalVideo,
  falVideoFiles,
  serveLocalFalVideo,
  writeLocalFalVideo,
} from '@/shared/services/private-fal-videos';
import { isShareId } from '@/shared/lib/video-share';

export const dynamic = 'force-dynamic';

function allowedFileUrl(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === 'https:' && host.includes('.') && /[a-z]/.test(host) && !host.endsWith('.local');
  } catch {
    return false;
  }
}

function scheduleBackground(task: Promise<unknown>) {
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

async function handle(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isShareId(id)) return new Response(null, { status: 404 });
  const share = await findShareById(id);
  if (!share?.enabled) return new Response(null, { status: 404 });
  const task = await findAITaskById(share.taskId);
  if (!task || task.deletedAt || task.status !== 'success' || task.mediaType !== 'video') {
    return new Response(null, { status: 404 });
  }
  const file = falVideoFiles(task)[0];
  if (!file || !allowedFileUrl(file)) return new Response(null, { status: 404 });

  const download = new URL(request.url).searchParams.get('download') === '1';
  const filename = `memereel-${(share.templateId || 'video').replace(/[^a-z0-9-]+/gi, '')}.mp4`;
  const disposition = download ? `attachment; filename="${filename}"` : undefined;
  const cacheControl = download ? 'private, no-store' : 'public, max-age=300';

  // Stream the archived copy directly from R2 with full Range/206 support so
  // browsers (especially iOS Safari) start playback immediately without
  // buffering the entire video in Worker memory.
  const local = await serveLocalFalVideo(request, task.id, 0, {
    cacheControl,
    contentDisposition: disposition,
    robotsTag: 'noindex, nofollow',
  });
  if (local) return local;

  const buildHeaders = (length: number) => {
    const headers = new Headers({
      'Content-Type': 'video/mp4',
      'Content-Length': String(length),
      'Accept-Ranges': 'bytes',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
    });
    if (disposition) headers.set('Content-Disposition', disposition);
    return headers;
  };

  // No archive yet: seed it from fal once and then stream from R2.
  const seeded = await backfillLocalFalVideo(task, 0);
  if (seeded) {
    const seededResponse = await serveLocalFalVideo(request, task.id, 0, {
      cacheControl,
      contentDisposition: disposition,
      robotsTag: 'noindex, nofollow',
    });
    if (seededResponse) return seededResponse;
  }

  try {
    const source = new URL(file);
    const falHost = source.hostname === 'fal.media' || source.hostname.endsWith('.fal.media');
    let upstream: Response;
    if (falHost) {
      const apiKey = (await getAllConfigs(true)).fal_api_key;
      if (!apiKey) return new Response(null, { status: 503 });
      upstream = await falVideoResponse(source, apiKey, {
        method: request.method === 'HEAD' ? 'HEAD' : 'GET',
        range: null,
      });
    } else {
      upstream = await fetch(source, {
        method: request.method === 'HEAD' ? 'HEAD' : 'GET',
        redirect: 'error',
      });
    }
    if (!upstream.ok) return new Response(null, { status: 502 });
    if (request.method === 'HEAD') {
      const len = Number(upstream.headers.get('Content-Length')) || 0;
      await upstream.body?.cancel();
      const headers = buildHeaders(len);
      if (!len) headers.delete('Content-Length');
      return new Response(null, { status: 200, headers });
    }
    if (!upstream.body) return new Response(null, { status: 502 });
    const bytes = new Uint8Array(await upstream.arrayBuffer());
    // Archive into R2 in the background so playback starts immediately.
    scheduleBackground(writeLocalFalVideo(task.id, 0, bytes));
    return new Response(bytes, { status: 200, headers: buildHeaders(bytes.byteLength) });
  } catch (error) {
    console.log('share media failed', error);
    return new Response(null, { status: 502 });
  }
}

export { handle as GET, handle as HEAD };
