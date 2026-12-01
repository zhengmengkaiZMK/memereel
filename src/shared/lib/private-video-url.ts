const privateVideoPrefix = '/api/ai/fal-video/';

export function privateFalVideoPath(taskId: string, index: number) {
  return `${privateVideoPrefix}${encodeURIComponent(taskId)}/${index}`;
}

export function isPrivateFalVideoPath(url: string) {
  return /^\/api\/ai\/fal-video\/[a-z0-9_-]+\/\d+(?:\?admin=1)?$/i.test(url);
}

export function videoDownloadUrl(url: string) {
  return isPrivateFalVideoPath(url)
    ? url
    : `/api/proxy/file?url=${encodeURIComponent(url)}`;
}
