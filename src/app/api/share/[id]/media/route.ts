import { falVideoResponse } from '@/extensions/ai/fal-video-cdn';
import { findAITaskById } from '@/shared/models/ai_task';
import { getAllConfigs } from '@/shared/models/config';
import { findShareById } from '@/shared/models/video-share';
import {
  backfillLocalFalVideo,
  falVideoFiles,
  readLocalFalVideo,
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

export async function GET(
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
  const buildHeaders = (length: number) => {
    const headers = new Headers({
      'Content-Type': 'video/mp4',
      'Content-Length': String(length),
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
    });
    if (download) headers.set('Content-Disposition', `attachment; filename="${filename}"`);
    return headers;
  };

  // Serve the archived copy from our own R2 — fal deletes its CDN files
  // shortly after generation, so the archive is the durable source.
  const local = await readLocalFalVideo(task.id, 0);
  if (local?.body) {
    const bytes = new Uint8Array(await new Response(local.body).arrayBuffer());
    return new Response(bytes, { status: 200, headers: buildHeaders(bytes.byteLength) });
  }

  // No archive yet: try to seed it from fal while the file still exists.
  const seeded = await backfillLocalFalVideo(task, 0);
  const seededBody = seeded ? await readLocalFalVideo(task.id, 0) : null;
  if (seededBody?.body) {
    const bytes = new Uint8Array(await new Response(seededBody.body).arrayBuffer());
    return new Response(bytes, { status: 200, headers: buildHeaders(bytes.byteLength) });
  }

  try {
    const source = new URL(file);
    const falHost = source.hostname === 'fal.media' || source.hostname.endsWith('.fal.media');
    let upstream: Response;
    if (falHost) {
      const apiKey = (await getAllConfigs(true)).fal_api_key;
      if (!apiKey) return new Response(null, { status: 503 });
      upstream = await falVideoResponse(source, apiKey, { method: 'GET', range: null });
    } else {
      upstream = await fetch(source, { redirect: 'error' });
    }
    if (!upstream.ok || !upstream.body) return new Response(null, { status: 502 });
    const bytes = new Uint8Array(await upstream.arrayBuffer());
    await writeLocalFalVideo(task.id, 0, bytes);
    return new Response(bytes, { status: 200, headers: buildHeaders(bytes.byteLength) });
  } catch (error) {
    console.log('share media failed', error);
    return new Response(null, { status: 502 });
  }
}
