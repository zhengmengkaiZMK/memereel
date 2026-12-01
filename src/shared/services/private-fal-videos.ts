import { falVideoSource } from '@/extensions/ai/fal-video-cdn';
import { privateFalVideoPath } from '@/shared/lib/private-video-url';
import { respData } from '@/shared/lib/resp';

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
