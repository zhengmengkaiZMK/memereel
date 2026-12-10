import { falVideoResponse, falVideoSource } from '@/extensions/ai/fal-video-cdn';
import { privateFalVideoPath } from '@/shared/lib/private-video-url';
import { respData } from '@/shared/lib/resp';
import { getAllConfigs } from '@/shared/models/config';
import { getPrivateImageBucket } from '@/shared/services/private-uploads';

type FalVideoTask = {
  id: string;
  provider: string;
  mediaType: string;
  status: string;
  taskInfo?: string | null;
  taskResult?: string | null;
};

export function isFalVideoTask(
  task: Pick<FalVideoTask, 'provider' | 'mediaType'>
) {
  return task.provider === 'fal' && task.mediaType === 'video';
}

function parse(value?: string | null): Record<string, unknown> {
  try {
    return JSON.parse(value || '{}') || {};
  } catch {
    return {};
  }
}

const outputKeys = [
  'videos',
  'video',
  'videoUrl',
  'video_url',
  'output',
  'content',
  'data',
  'task_result',
  'result',
  'url',
  'uri',
  'src',
];

function videoUrls(data: unknown, depth = 0): string[] {
  if (!data || depth > 5) return [];
  if (typeof data === 'string') {
    const source = falVideoSource(data);
    return source ? [source.href] : [];
  }
  if (Array.isArray(data)) {
    return [...new Set(data.flatMap((entry) => videoUrls(entry, depth + 1)))];
  }
  if (typeof data === 'object') {
    for (const key of outputKeys) {
      const files = videoUrls(
        (data as Record<string, unknown>)[key],
        depth + 1
      );
      if (files.length > 0) return files;
    }
  }
  return [];
}

export function falVideoFiles(
  task: Pick<FalVideoTask, 'taskInfo' | 'taskResult'>
) {
  // Poll and webhook store the provider response. Older records may have only taskInfo.
  const providerFiles = videoUrls(parse(task.taskResult));
  return providerFiles.length ? providerFiles : videoUrls(parse(task.taskInfo));
}

export function privateFalVideoLinks(task: FalVideoTask) {
  return task.status === 'success'
    ? falVideoFiles(task).map((_, index) => privateFalVideoPath(task.id, index))
    : [];
}

export function falVideoTaskResponse<T extends FalVideoTask>(task: T) {
  if (!isFalVideoTask(task)) return respData(task);
  const errorMessage = parse(task.taskInfo).errorMessage;
  const response = respData({
    ...task,
    options: null,
    taskInfo: JSON.stringify({
      videos: privateFalVideoLinks(task).map((videoUrl) => ({ videoUrl })),
      ...(typeof errorMessage === 'string' && {
        errorMessage: errorMessage.replace(/https?:\/\/[^\s"'<>]+/gi, '[link]'),
      }),
    }),
    taskResult: null,
  });
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

// ---------------------------------------------------------------------------
// Local archive of generated videos.
//
// fal deletes result files from its CDN shortly after generation (observed
// within ~1 day), while task_result only stores the fal CDN URL. Any playback
// or share page that proxies fal on demand breaks once that happens. So every
// served video is archived under `output/<taskId>/<index>.mp4` in our own R2
// (no lifecycle rules on that prefix) and served from there; the fal URL is
// only used as a fallback/seed. Archiving must happen while fal still serves
// the file — dead URLs cannot be repaired.
// ---------------------------------------------------------------------------

export function localFalVideoKey(taskId: string, index: number) {
  return `output/${taskId}/${index}.mp4`;
}

export async function readLocalFalVideo(taskId: string, index: number) {
  const bucket = getPrivateImageBucket();
  if (!bucket) return null;
  try {
    return await bucket.get(localFalVideoKey(taskId, index));
  } catch {
    return null;
  }
}

export async function writeLocalFalVideo(
  taskId: string,
  index: number,
  bytes: Uint8Array
) {
  const bucket = getPrivateImageBucket();
  if (!bucket) return;
  try {
    await bucket.put(localFalVideoKey(taskId, index), bytes.buffer as ArrayBuffer, {
      httpMetadata: { contentType: 'video/mp4' },
    });
  } catch (error) {
    console.error('[fal-video] local archive failed', {
      taskId,
      index,
      error: error instanceof Error ? error.message : error,
    });
  }
}

/**
 * Seed the archive by downloading the fal CDN copy. Used when a playback
 * request finds no local copy yet (pre-archive tasks or the first view after
 * the fix). No-op when the file is already archived or fal no longer serves
 * it.
 */
export async function backfillLocalFalVideo(
  task: Pick<FalVideoTask, 'id' | 'taskInfo' | 'taskResult'>,
  index: number
): Promise<boolean> {
  const bucket = getPrivateImageBucket();
  if (!bucket) return false;
  const key = localFalVideoKey(task.id, index);
  try {
    if (await bucket.head(key)) return true;
  } catch {
    // treat as missing
  }
  const url = falVideoFiles(task)[index];
  if (!url || !url.includes('fal.media')) return false;
  const { fal_api_key: apiKey } = await getAllConfigs(true);
  if (!apiKey) return false;
  try {
    const resp = await falVideoResponse(new URL(url), apiKey, {
      method: 'GET',
      range: null,
    });
    if (!resp.ok || !resp.body) {
      await resp.body?.cancel();
      console.error('[fal-video] backfill source unavailable', {
        taskId: task.id,
        status: resp.status,
      });
      return false;
    }
    const bytes = new Uint8Array(await resp.arrayBuffer());
    await bucket.put(key, bytes.buffer as ArrayBuffer, {
      httpMetadata: { contentType: 'video/mp4' },
    });
    return true;
  } catch (error) {
    console.error('[fal-video] backfill failed', {
      taskId: task.id,
      error: error instanceof Error ? error.message : error,
    });
    return false;
  }
}

const localHeaders = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow, nosnippet',
};

/**
 * Serve the archived copy of a generated video with player-friendly
 * semantics (HEAD probe, open-ended range → 200 full body, seek → 206 via
 * R2 ranged read). Returns null when no archive exists so callers fall back
 * to the provider proxy.
 */
export async function serveLocalFalVideo(
  request: Request,
  taskId: string,
  index: number
): Promise<Response | null> {
  const bucket = getPrivateImageBucket();
  if (!bucket) return null;
  const key = localFalVideoKey(taskId, index);
  let size = 0;
  try {
    size = (await bucket.head(key))?.size ?? 0;
  } catch {
    return null;
  }
  if (!size) return null;

  const headers = new Headers(localHeaders);
  headers.set('Content-Type', 'video/mp4');
  headers.set('Accept-Ranges', 'bytes');

  if (request.method === 'HEAD') {
    headers.set('Content-Length', String(size));
    return new Response(null, { status: 200, headers });
  }

  const range = request.headers.get('Range');
  const partial =
    !!range && range !== 'bytes=0-' && /^bytes=(?:\d+-\d*|-\d+)$/.test(range);
  if (!partial) {
    const obj = await bucket.get(key);
    if (!obj) return null;
    headers.set('Content-Length', String(size));
    return new Response(obj.body, { status: 200, headers });
  }

  const match = /^bytes=(\d+)?-(\d+)?$/.exec(range!);
  if (!match) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  const [, rawStart, rawEnd] = match;
  let offset: number;
  let length: number | undefined;
  if (rawStart === undefined) {
    // suffix form "bytes=-N"
    const suffix = rawEnd !== undefined ? parseInt(rawEnd) : 0;
    offset = Math.max(0, size - suffix);
    length = suffix || undefined;
  } else {
    offset = parseInt(rawStart);
    length = rawEnd !== undefined ? parseInt(rawEnd) - offset + 1 : undefined;
  }
  if (offset >= size) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }

  try {
    const obj = await bucket.get(key, { range: { offset, length } });
    if (!obj) return null;
    const endByte = Math.min(size - 1, offset + (length ?? size - offset) - 1);
    headers.set('Content-Length', String(endByte - offset + 1));
    headers.set('Content-Range', `bytes ${offset}-${endByte}/${size}`);
    return new Response(obj.body, { status: 206, headers });
  } catch (error) {
    console.error('[fal-video] local range read failed', {
      taskId,
      error: error instanceof Error ? error.message : error,
    });
    return null;
  }
}
