import { getUuid } from '@/shared/lib/hash';

import { saveFiles } from '.';
import { privateFalVideoAcl } from './fal-video-cdn';
import {
  AIConfigs,
  AIFile,
  AIGenerateParams,
  AIImage,
  AIMediaType,
  AIProvider,
  AITaskResult,
  AITaskStatus,
  AIVideo,
} from './types';

/**
 * Fal configs
 * @docs https://fal.ai/
 */
export interface FalConfigs extends AIConfigs {
  apiKey: string;
  customStorage?: boolean; // use custom storage to save files
}

/**
 * Fal provider
 * @docs https://fal.ai/
 */
export class FalProvider implements AIProvider {
  // provider name
  readonly name = 'fal';
  // provider configs
  configs: FalConfigs;

  // api base url
  private baseUrl = 'https://queue.fal.run';

  // init provider
  constructor(configs: FalConfigs) {
    this.configs = configs;
  }

  // generate task
  async generate({
    params,
  }: {
    params: AIGenerateParams;
  }): Promise<AITaskResult> {
    const { mediaType, model, prompt, options, callbackUrl } = params;

    if (!mediaType) {
      throw new Error('mediaType is required');
    }

    if (!model) {
      throw new Error('model is required');
    }

    if (!prompt) {
      throw new Error('prompt is required');
    }

    // build request params
    const input = this.formatInput({
      mediaType,
      model,
      prompt,
      options,
    });

    let apiUrl = `${this.baseUrl}/${model}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Key ${this.configs.apiKey}`,
    };

    if (mediaType === AIMediaType.VIDEO) {
      headers['X-Fal-Object-Lifecycle-Preference'] = JSON.stringify({
        initial_acl: privateFalVideoAcl,
      });
    }

    const isValidCallbackUrl =
      callbackUrl &&
      callbackUrl.startsWith('http') &&
      !callbackUrl.includes('localhost') &&
      !callbackUrl.includes('127.0.0.1');

    if (isValidCallbackUrl) {
      apiUrl += `?fal_webhook=${callbackUrl}`;
    }

    console.log('fal request', { model, mediaType });

    const resp = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(input),
    });

    if (!resp.ok) {
      throw new Error(`request failed with status: ${resp.status}`);
    }

    const data = await resp.json();

    if (!data || !data.request_id) {
      throw new Error('generate failed: no request_id');
    }

    return {
      taskStatus: AITaskStatus.PENDING,
      taskId: data.request_id,
      taskInfo: {},
      taskResult: data,
    };
  }

  // query task
  async query({
    taskId,
    model,
    mediaType,
    taskResult,
  }: {
    taskId: string;
    model?: string;
    mediaType?: AIMediaType;
    taskResult?: any;
  }): Promise<AITaskResult> {
    // Fal returns authoritative status_url/response_url in the submit response.
    // Use them when available; keep the legacy model-derived URLs for old tasks.
    const submitResult = taskResult && typeof taskResult === 'object' ? taskResult : undefined;
    const queryModel = this.getQueryModel(model);
    const statusUrl = this.getFalUrl(submitResult?.status_url, `${this.baseUrl}/${queryModel}/requests/${taskId}/status`);
    const resultUrl = this.getFalUrl(
      submitResult?.response_url,
      `${this.baseUrl}/${queryModel}/requests/${taskId}`
    );
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Key ${this.configs.apiKey}`,
    };

    const statusResp = await fetch(statusUrl, {
      method: 'GET',
      headers,
    });

    if (!statusResp.ok) {
      const detail = await statusResp.text().catch(() => '');
      console.error('fal status query failed', {
        status: statusResp.status,
        url: statusUrl,
        detail: detail.slice(0, 500),
      });
      throw new Error(`request failed with status: ${statusResp.status}`);
    }

    const statusData = await statusResp.json();
    const taskStatus = this.mapStatus(statusData.status);

    // if task is not completed, return status only
    if (taskStatus !== AITaskStatus.SUCCESS) {
      return {
        taskId,
        taskStatus,
        taskInfo: {
          status: statusData.status,
          errorCode: '',
          errorMessage: '',
        },
        // Keep the resolved query URLs in taskResult so later polls (and the
        // webhook handler) do not lose them when they overwrite taskResult.
        taskResult: {
          ...statusData,
          status_url: statusUrl,
          response_url: resultUrl,
        },
      };
    }

    // get result if task is completed
    const resultResp = await fetch(resultUrl, {
      method: 'GET',
      headers,
    });

    if (!resultResp.ok) {
      const detail = await resultResp.text().catch(() => '');

      // Failed generations come back as 422 on the result endpoint with the
      // upstream validation error (e.g. video_too_small). Map them to FAILED
      // so the task terminates and credits are refunded instead of polling
      // the same error forever.
      if (resultResp.status === 422) {
        const message = this.extractErrorMessage(detail) || 'upstream rejected the request';
        console.error('fal generation failed', { status: resultResp.status, url: resultUrl, message });
        return {
          taskId,
          taskStatus: AITaskStatus.FAILED,
          taskInfo: {
            status: 'ERROR',
            errorCode: 'upstream_error',
            errorMessage: message,
          },
          taskResult: detail ? { error: detail.slice(0, 2000) } : null,
        };
      }

      console.error('fal result query failed', {
        status: resultResp.status,
        url: resultUrl,
        detail: detail.slice(0, 500),
      });
      throw new Error(`request failed with status: ${resultResp.status}`);
    }

    const data = await resultResp.json();

    let images: AIImage[] | undefined = undefined;
    let videos: AIVideo[] | undefined = undefined;

    if (mediaType === AIMediaType.VIDEO) {
      // handle video output
      if (data.video && data.video.url) {
        videos = [
          {
            id: '',
            createTime: new Date(),
            videoUrl: data.video.url,
          },
        ];
      } else if (data.videos && Array.isArray(data.videos)) {
        videos = data.videos.map((video: any) => ({
          id: '',
          createTime: new Date(),
          videoUrl: video.url,
        }));
      }
    } else {
      // handle image output (default)
      if (data.images && Array.isArray(data.images)) {
        images = data.images.map((image: any) => ({
          id: '',
          createTime: new Date(),
          imageUrl: image.url,
        }));
      }
    }

    // Custom image storage keeps its existing behavior. Videos stay on fal with private ACLs.
    if (taskStatus === AITaskStatus.SUCCESS && this.configs.customStorage) {
      // save images
      if (images && images.length > 0) {
        const filesToSave: AIFile[] = [];
        images.forEach((image, index) => {
          if (image.imageUrl) {
            filesToSave.push({
              url: image.imageUrl,
              contentType: 'image/png',
              key: `fal/image/${getUuid()}.png`,
              index: index,
              type: 'image',
            });
          }
        });

        if (filesToSave.length > 0) {
          const uploadedFiles = await saveFiles(filesToSave);
          if (uploadedFiles) {
            uploadedFiles.forEach((file: AIFile) => {
              if (file && file.url && images && file.index !== undefined) {
                const image = images[file.index];
                if (image) {
                  image.imageUrl = file.url;
                }
              }
            });
          }
        }
      }
    }

    return {
      taskId,
      taskStatus,
      taskInfo: {
        images,
        videos,
        status: statusData.status,
        errorCode: '',
        errorMessage: '',
        createTime: new Date(),
      },
      taskResult: data,
    };
  }

  private getFalUrl(value: unknown, fallback: string): string {
    if (typeof value !== 'string' || !value) {
      return fallback;
    }
    try {
      const parsed = new URL(value);
      if (parsed.protocol === 'https:' && parsed.origin === this.baseUrl) {
        return parsed.toString();
      }
    } catch {
      // Ignore malformed provider URLs and use the safe fallback.
    }
    return fallback;
  }

  // Extract a human-readable message from fal's error payload, e.g.
  // {"detail":[{"msg":"Video dimensions are too small..."}]}
  private extractErrorMessage(detail: string): string {
    try {
      const parsed = JSON.parse(detail);
      const items = Array.isArray(parsed?.detail) ? parsed.detail : null;
      if (items && items.length > 0 && items[0]?.msg) {
        return String(items[0].msg);
      }
      if (typeof parsed?.detail === 'string') {
        return parsed.detail;
      }
    } catch {
      // Not JSON — fall through.
    }
    return detail.slice(0, 300);
  }

  private mapStatus(status: string): AITaskStatus {
    switch (status) {
      case 'IN_QUEUE':
        return AITaskStatus.PENDING;
      case 'IN_PROGRESS':
        return AITaskStatus.PROCESSING;
      case 'COMPLETED':
        return AITaskStatus.SUCCESS;
      case 'FAILED':
        return AITaskStatus.FAILED;
      default:
        throw new Error(`unknown status: ${status}`);
    }
  }

  // get query model name (first two parts)
  // e.g. fal-ai/bytedance/seedream/v4/edit -> fal-ai/bytedance
  // Verified against the live queue gateway (2026-10): GET status/result routes
  // only exist under the TOP-LEVEL app path. Deep endpoint paths (e.g.
  // fal-ai/kling-video/o3/pro/video-to-video/reference/requests/{id}/status)
  // answer 405 for GET, so the full model ID must NOT be used for polling.
  // This ALSO applies to kling/v4/reference-to-video (re-verified 2026-10-27:
  // GET /kling/v4/reference-to-video/requests/{id}/status -> 405 while
  // GET /kling/v4/requests/{id}/status is a valid route), even though the
  // endpoint's OpenAPI document claims full-path status routes. Always
  // truncate to the top-level app path.
  private getQueryModel(model?: string): string {
    if (!model) {
      return '';
    }
    const parts = model.split('/');
    if (parts.length <= 2) {
      return model;
    }
    return `${parts[0]}/${parts[1]}`;
  }

  // format input
  private formatInput({
    mediaType,
    model,
    prompt,
    options,
  }: {
    mediaType: AIMediaType;
    model: string;
    prompt: string;
    options: any;
  }): any {
    let input: any = {
      prompt,
    };

    if (!options) {
      return input;
    }

    // Kling O3 Pro Reference V2V has its own schema: video_url (required),
    // image_urls (array), duration as a string enum, no resolution field.
    // Map the shared option names to this endpoint's contract and strip
    // fields the schema does not accept so upstream never rejects the call.
    if (model === 'fal-ai/kling-video/o3/pro/video-to-video/reference') {
      input = {
        prompt,
        shot_type: 'customize',
        ...(options.video_input && Array.isArray(options.video_input)
          ? { video_url: options.video_input[0] }
          : options.video_url
            ? { video_url: options.video_url }
            : {}),
        ...(options.image_input && Array.isArray(options.image_input)
          ? { image_urls: options.image_input }
          : options.image_urls && Array.isArray(options.image_urls)
            ? { image_urls: options.image_urls }
            : {}),
        ...(options.aspect_ratio ? { aspect_ratio: options.aspect_ratio } : {}),
        ...(options.duration !== undefined && options.duration !== null
          ? { duration: String(options.duration) }
          : {}),
        ...(options.keep_audio !== undefined ? { keep_audio: !!options.keep_audio } : {}),
      };
      return input;
    }

    // Wan 3.0 Reference-to-Video has its own schema: reference_video_urls
    // (array), reference_image_urls (array), integer duration 2-30, optional
    // resolution tier and generated-audio switch. Map the shared option names
    // to this endpoint's contract and strip fields it does not accept.
    if (model === 'alibaba/wan-3.0/reference-to-video') {
      input = {
        prompt,
        ...(options.video_input && Array.isArray(options.video_input) && options.video_input.length
          ? { reference_video_urls: options.video_input.slice(0, 5) }
          : {}),
        ...(options.image_input && Array.isArray(options.image_input) && options.image_input.length
          ? { reference_image_urls: options.image_input.slice(0, 10) }
          : {}),
        ...(options.audio_input && Array.isArray(options.audio_input) && options.audio_input.length
          ? { reference_audio_urls: options.audio_input.slice(0, 5) }
          : {}),
        ...(options.duration !== undefined && options.duration !== null
          ? { duration: Number(options.duration) }
          : {}),
        ...(options.aspect_ratio ? { aspect_ratio: options.aspect_ratio } : {}),
        ...(options.resolution ? { resolution: options.resolution } : {}),
        ...(options.audio !== undefined ? { audio: !!options.audio } : {}),
      };
      return input;
    }

    // Kling v4 Reference-to-Video has its own schema: video_urls (array, up
    // to 5 reference videos), image_urls (array, up to 10), integer duration
    // 3-30, resolution 720p/1080p, aspect_ratio auto/16:9/9:16/1:1/21:9. No
    // audio switch — audio is generated natively. Map the shared option names
    // to this endpoint's contract and strip fields it does not accept.
    if (model === 'kling/v4/reference-to-video') {
      input = {
        prompt,
        ...(options.video_input && Array.isArray(options.video_input) && options.video_input.length
          ? { video_urls: options.video_input.slice(0, 5) }
          : {}),
        ...(options.image_input && Array.isArray(options.image_input) && options.image_input.length
          ? { image_urls: options.image_input.slice(0, 10) }
          : {}),
        ...(options.duration !== undefined && options.duration !== null
          ? { duration: Number(options.duration) }
          : {}),
        ...(options.aspect_ratio ? { aspect_ratio: options.aspect_ratio } : {}),
        ...(options.resolution ? { resolution: options.resolution } : {}),
      };
      return input;
    }

    // Happy Wan Reference-to-Video has its own schema: reference_video_urls
    // (array, up to 10 clips of 2-45s / <=100MB each), reference_image_urls
    // (array, up to 50), reference_audio_urls (array, up to 10), integer
    // duration 2-15, resolution 720p only, aspect_ratio adaptive/16:9/9:16/1:1
    // and a generated-audio switch. Map the shared option names to this
    // endpoint's contract and strip fields it does not accept.
    if (model === 'alibaba/happy-wan/reference-to-video') {
      input = {
        prompt,
        ...(options.video_input && Array.isArray(options.video_input) && options.video_input.length
          ? { reference_video_urls: options.video_input.slice(0, 10) }
          : {}),
        ...(options.image_input && Array.isArray(options.image_input) && options.image_input.length
          ? { reference_image_urls: options.image_input.slice(0, 50) }
          : {}),
        ...(options.audio_input && Array.isArray(options.audio_input) && options.audio_input.length
          ? { reference_audio_urls: options.audio_input.slice(0, 10) }
          : {}),
        ...(options.duration !== undefined && options.duration !== null
          ? { duration: Number(options.duration) }
          : {}),
        ...(options.aspect_ratio ? { aspect_ratio: options.aspect_ratio } : {}),
        ...(options.resolution ? { resolution: options.resolution } : {}),
        ...(options.audio !== undefined ? { audio: !!options.audio } : {}),
      };
      return input;
    }

    // input with all custom options
    input = {
      ...input,
      ...options,
    };

    // image_input is the default options
    if (options.image_input && Array.isArray(options.image_input)) {
      if (['fal-ai/kling-video/o1/video-to-video/edit'].includes(model)) {
        input.input_images = options.image_input;
      } else {
        input.image_url = options.image_input[0];
      }
      delete input.image_input;
    }

    // video_input is the default options
    if (options.video_input && Array.isArray(options.video_input)) {
      input.video_url = options.video_input[0];
      delete input.video_input;
    }

    return input;
  }
}
