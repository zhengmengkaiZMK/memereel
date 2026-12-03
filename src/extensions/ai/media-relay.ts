import { getUuid } from '@/shared/lib/hash';
import {
  AIConfigs,
  AIGenerateParams,
  AIImage,
  AIMediaType,
  AIProvider,
  AITaskResult,
  AITaskStatus,
} from './types';

export interface MediaRelayEndpointConfigs {
  apiKey: string;
  baseUrl: string;
}

export interface MediaRelayConfigs extends AIConfigs {
  image?: MediaRelayEndpointConfigs;
  video?: MediaRelayEndpointConfigs;
}

function parseResponse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    const events = text
      .split(/\r?\n\r?\n/)
      .flatMap((frame) => frame.split(/\r?\n/).filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trim()))
      .filter((data) => data && data !== '[DONE]')
      .map((data) => {
        try { return JSON.parse(data); } catch { return null; }
      })
      .filter(Boolean);
    const error = events.find((event) => event.error || event.type === 'error');
    if (error) throw new Error('media relay returned an image generation error');
    return [...events].reverse().find((event) =>
      event.type !== 'image_generation.partial_image' &&
      (event.b64_json || event.data?.length || event.item?.result)
    ) ?? events[events.length - 1] ?? {};
  }
}

function imageUrls(data: any): string[] {
  if (data.b64_json || data.item?.result) return [`data:image/png;base64,${data.b64_json || data.item.result}`];
  const values = data.data ?? data.images ?? data.output ?? [];
  return (Array.isArray(values) ? values : [values]).map((item: any) => {
    if (typeof item === 'string') return item;
    if (item?.url) return item.url;
    if (item?.b64_json) return `data:image/png;base64,${item.b64_json}`;
    return undefined;
  }).filter(Boolean);
}

export class MediaRelayProvider implements AIProvider {
  readonly name = 'media-relay';
  configs: MediaRelayConfigs;
  private endpoints: Partial<Record<AIMediaType, MediaRelayEndpointConfigs>>;

  constructor(configs: MediaRelayConfigs) {
    const normalize = (endpoint?: MediaRelayEndpointConfigs) =>
      endpoint ? { ...endpoint, baseUrl: endpoint.baseUrl.replace(/\/$/, '') } : undefined;
    this.configs = { ...configs };
    this.endpoints = {
      [AIMediaType.IMAGE]: normalize(configs.image),
      [AIMediaType.VIDEO]: normalize(configs.video),
    };
  }

  private endpoint(mediaType?: AIMediaType): MediaRelayEndpointConfigs {
    const endpoint = mediaType ? this.endpoints[mediaType] : undefined;
    if (!endpoint) {
      throw new Error(mediaType === AIMediaType.VIDEO ? '视频中转站未配置 Base URL 或 API Key' : '绘画中转站未配置 Base URL 或 API Key');
    }
    return endpoint;
  }

  private async request(mediaType: AIMediaType, path: string, init: RequestInit) {
    const endpoint = this.endpoint(mediaType);
    const response = await fetch(`${endpoint.baseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${endpoint.apiKey}`,
        ...(init.headers || {}),
      },
    });
    const text = await response.text();
    if (!response.ok) throw new Error(`media relay request failed (${response.status}): ${text.slice(0, 500)}`);
    return { response, data: parseResponse(text) };
  }

  private async saveBase64Images(data: any): Promise<string[]> {
    const urls = imageUrls(data);
    const saved: string[] = [];
    const { getStorageService } = await import('@/shared/services/storage');
    const storage = await getStorageService();
    for (const url of urls) {
      if (!url.startsWith('data:')) {
        saved.push(url);
        continue;
      }
      const match = url.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) continue;
      const [, contentType, encoded] = match;
      const body = Buffer.from(encoded, 'base64');
      let storedUrl: string | undefined;
      try {
        const result = await storage.uploadFile({
          body,
          key: `media-relay/image/${getUuid()}.png`,
          contentType,
        });
        if (result && result.success === false) {
          console.error('media relay: upload image to storage failed', result.error);
        }
        storedUrl = result?.url;
      } catch (error) {
        const message = error instanceof Error ? error.message : '';
        if (!message.includes('No storage provider configured')) throw error;
        const { storePrivateObject } = await import('@/shared/services/private-uploads');
        storedUrl = (await storePrivateObject(body, 'png', contentType, 60 * 60 * 24 * 30)).url;
      }
      if (storedUrl) saved.push(storedUrl);
    }
    return saved;
  }

  private async persistVideoUrl(data: any): Promise<string | undefined> {
    const rawUrl =
      data.video?.url ||
      data.video_url ||
      (typeof data.output === 'string' ? data.output : data.output?.url) ||
      data.data?.url ||
      data.url;
    if (typeof rawUrl !== 'string' || !rawUrl) return undefined;

    const endpoint = this.endpoint(AIMediaType.VIDEO);
    let url: string;
    try {
      url = new URL(rawUrl, endpoint.baseUrl).toString();
    } catch {
      console.error('media relay: invalid video url', { url: rawUrl });
      return rawUrl;
    }

    try {
      const endpointOrigin = new URL(endpoint.baseUrl).origin;
      const headers = url.startsWith(endpointOrigin)
        ? { Authorization: `Bearer ${endpoint.apiKey}` }
        : undefined;
      const response = await fetch(url, headers ? { headers } : undefined);
      if (!response.ok) {
        console.error('media relay: download video failed', {
          status: response.status,
          statusText: response.statusText,
          url,
        });
        return url;
      }
      const { getStorageService } = await import('@/shared/services/storage');
      const storage = await getStorageService();
      const result = await storage.uploadFile({
        body: Buffer.from(await response.arrayBuffer()),
        key: `media-relay/video/${getUuid()}.mp4`,
        contentType: response.headers.get('content-type')?.split(';')[0] || 'video/mp4',
      });
      if (result && result.success === false) {
        console.error('media relay: upload video to storage failed', {
          error: result.error,
          provider: result.provider,
          url,
        });
      }
      if (!result?.url) {
        console.error('media relay: video not persisted to storage, upstream url may expire', { url });
      }
      return result?.url || url;
    } catch (e) {
      console.error('media relay: persist video failed', {
        url,
        error: e instanceof Error ? e.message : String(e),
        stack: e instanceof Error ? e.stack : undefined,
      });
      return url;
    }
  }

  async generate({ params }: { params: AIGenerateParams }): Promise<AITaskResult> {
    if (!params.model) throw new Error('model is required');
    if (params.mediaType === AIMediaType.IMAGE) {
      const input = params.options?.image_input?.[0];
      const path = input ? '/images/edits' : '/images/generations';
      let data: any;
      if (input) {
        const source = await fetch(input);
        if (!source.ok) throw new Error('failed to fetch source image');
        const bytes = Buffer.from(await source.arrayBuffer());
        const boundary = `----media-relay-${getUuid()}`;
        const fields = { prompt: params.prompt || '', model: params.model, n: '1', size: params.options?.size || '1024x1024', stream: 'true', response_format: 'b64_json' };
        const parts: Buffer[] = [];
        for (const [key, value] of Object.entries(fields)) parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${value}\r\n`));
        parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="source.png"\r\nContent-Type: ${source.headers.get('content-type') || 'image/png'}\r\n\r\n`), bytes, Buffer.from(`\r\n--${boundary}--\r\n`));
        ({ data } = await this.request(AIMediaType.IMAGE, path, { method: 'POST', headers: { 'Content-Type': `multipart/form-data; boundary=${boundary}` }, body: Buffer.concat(parts) }));
      } else {
        ({ data } = await this.request(AIMediaType.IMAGE, path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' }, body: JSON.stringify({ model: params.model, prompt: params.prompt, n: 1, size: params.options?.size || '1024x1024', stream: true, response_format: 'b64_json', ...params.options }) }));
      }
      const urls = await this.saveBase64Images(data);
      if (!urls.length) throw new Error('media relay returned no image');
      const images: AIImage[] = urls.map((url) => ({ id: getUuid(), imageUrl: url, imageType: 'image/png', createTime: new Date() }));
      return { taskStatus: AITaskStatus.SUCCESS, taskId: getUuid(), taskInfo: { images, status: 'success' }, taskResult: { data: urls.map((url) => ({ url })) } };
    }

    if (params.mediaType === AIMediaType.VIDEO) {
      if (params.options?.video_input?.length) throw new Error('中转站暂不支持视频转视频 / relay does not support video-to-video');
      const body: Record<string, any> = {
        model: params.model,
        prompt: params.prompt,
        resolution: params.options?.resolution || '720p',
        duration: params.options?.duration || 8,
      };
      if (params.options?.aspect_ratio) body.aspect_ratio = params.options.aspect_ratio;
      const images = params.options?.image_input;
      if (images?.length) {
        if (params.model === 'grok-imagine-video-1.5') {
          if (!Array.isArray(images) || images.length > 7) throw new Error('R2V supports up to seven reference images');
          if (!['480p', '720p'].includes(body.resolution)) throw new Error('R2V supports 480p or 720p resolution');
          body.reference_images = images.map((url: string) => ({ url }));
        } else {
          if (!Array.isArray(images) || images.length !== 1) throw new Error('This relay model supports exactly one reference image');
          body.image = { url: images[0] };
        }
      }
      const { data } = await this.request(AIMediaType.VIDEO, '/videos/generations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const taskId = data.request_id || data.id;
      if (!taskId) throw new Error('media relay returned no request_id');
      return { taskStatus: AITaskStatus.PENDING, taskId, taskInfo: { status: data.status || 'pending' }, taskResult: data };
    }
    throw new Error(`mediaType not supported: ${params.mediaType}`);
  }

  async query({ taskId, mediaType }: { taskId: string; mediaType?: string }): Promise<AITaskResult> {
    if (mediaType !== AIMediaType.VIDEO) throw new Error('query is only supported for video tasks');
    // Gateways differ on the poll path: xAI passthrough uses /videos/{request_id},
    // while new-api style task relays expose /videos/generations/{task_id} and may
    // return their OWN task id at create time (not the upstream request_id). A 404
    // on the xAI-style path can therefore mean the id is a gateway task id — retry
    // the task-style path before giving up (verified 2026-10: apikey.fan returns
    // "Video request not found" when polling a gateway task id the xAI way).
    let data: any;
    try {
      ({ data } = await this.request(AIMediaType.VIDEO, `/videos/${encodeURIComponent(taskId)}`, { method: 'GET' }));
    } catch (e) {
      if (!/^\s*media relay request failed \(404\)/.test(e instanceof Error ? e.message : '')) throw e;
      ({ data } = await this.request(AIMediaType.VIDEO, `/videos/generations/${encodeURIComponent(taskId)}`, { method: 'GET' }));
    }
    const status = String(data.status || '').toLowerCase();
    if (['completed', 'done', 'succeeded', 'success'].includes(status)) {
      const videoUrl = await this.persistVideoUrl(data);
      if (!videoUrl) return { taskStatus: AITaskStatus.FAILED, taskId, taskInfo: { status, errorMessage: 'media relay returned no video URL' }, taskResult: data };
      return { taskStatus: AITaskStatus.SUCCESS, taskId, taskInfo: { status, videos: [{ videoUrl }] }, taskResult: { ...data, video: { ...data.video, url: videoUrl } } };
    }
    // "expired" is a terminal xAI state (temporary URL / request lifetime passed)
    if (['failed', 'error', 'cancelled', 'canceled', 'expired'].includes(status)) return { taskStatus: AITaskStatus.FAILED, taskId, taskInfo: { status, errorMessage: data.error || data.message }, taskResult: data };
    return { taskStatus: AITaskStatus.PROCESSING, taskId, taskInfo: { status: status || 'processing' }, taskResult: data };
  }
}
