import { getCloudflareContext } from '@opennextjs/cloudflare';

import { envConfigs } from '@/config';
import { isCloudflareWorker } from '@/shared/lib/env';

const referenceLifetimeSeconds = 60 * 60;
const referenceId = /^[a-f0-9-]{36}\.(?:jpg|png|webp|mp4|mov|webm)$/;
const signatureFormat = /^[a-f0-9]{64}$/;
const encoder = new TextEncoder();

type PrivateImageBucket = {
  put(
    key: string,
    body: ArrayBuffer,
    options: { httpMetadata: { contentType: string } }
  ): Promise<unknown>;
  get(key: string): Promise<{
    body: ReadableStream<Uint8Array>;
    size: number;
    httpEtag?: string;
    httpMetadata?: { contentType?: string };
  } | null>;
  get(
    key: string,
    options: { range: { offset?: number; length?: number; suffix?: number } }
  ): Promise<{
    body: ReadableStream<Uint8Array>;
    size: number;
    httpEtag?: string;
    range?: { offset?: number; length?: number; suffix?: number };
    httpMetadata?: { contentType?: string };
  } | null>;
  head(key: string): Promise<{ size: number; httpEtag?: string } | null>;
};

export function getPrivateImageBucket(): PrivateImageBucket | undefined {
  if (!isCloudflareWorker) return;
  const { env } = getCloudflareContext();
  return (env as { MEMEREEL_UPLOADS?: PrivateImageBucket }).MEMEREEL_UPLOADS;
}

function signingKey() {
  if (!envConfigs.auth_secret)
    throw new Error('Storage signing key is unavailable');
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(`MemeReel image retrieval\0${envConfigs.auth_secret}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function signedReferenceUrl(id: string, lifetimeSeconds: number) {
  const expires = Math.floor(Date.now() / 1000) + lifetimeSeconds;
  const mac = await crypto.subtle.sign(
    'HMAC',
    await signingKey(),
    encoder.encode(`${id}/${expires}`)
  );
  const url = new URL(`/api/storage/reference/${id}`, envConfigs.app_url);
  url.searchParams.set('expires', String(expires));
  url.searchParams.set('sig', Buffer.from(mac).toString('hex'));
  return url.href;
}

/**
 * Re-sign a stored-reference URL with a fresh expiry. Upstream model
 * providers (fal etc.) fetch these URLs when the job runs, so URLs minted
 * at upload time may already be expired by then — especially the admin
 * reference video whose URL lives in the config table indefinitely.
 * Non-reference URLs (public R2, external hosts) pass through unchanged.
 */
export async function resignReferenceUrl(
  url: string,
  lifetimeSeconds: number
): Promise<string> {
  try {
    const parsed = new URL(url);
    const match = /^\/api\/storage\/reference\/([a-f0-9-]{36}\.(?:jpg|png|webp|mp4|mov|webm))$/.exec(
      parsed.pathname
    );
    if (!match) return url;
    return await signedReferenceUrl(match[1], lifetimeSeconds);
  } catch {
    return url;
  }
}

export async function uploadPrivateReference(
  bucket: PrivateImageBucket,
  file: File,
  extension: string
) {
  const id = `${crypto.randomUUID()}.${extension}`;
  const url = await signedReferenceUrl(id, referenceLifetimeSeconds);

  await bucket.put(`input/${id}`, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });
  return { url, key: id, filename: file.name, deduped: false };
}

/** Used when the public R2 API keys are not configured. The signed URL is fetchable without a login. */
export async function storePrivateObject(
  bytes: Uint8Array,
  extension: string,
  contentType: string,
  lifetimeSeconds: number
) {
  const bucket = getPrivateImageBucket();
  if (!bucket) throw new Error('Private storage is unavailable');
  const id = `${crypto.randomUUID()}.${extension}`;
  if (!referenceId.test(id)) throw new Error('Unsupported private object');
  const url = await signedReferenceUrl(id, lifetimeSeconds);
  const body = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  await bucket.put(`input/${id}`, body, {
    httpMetadata: { contentType },
  });
  return { url, key: id };
}

export async function readPrivateReference(
  id: string,
  search: URLSearchParams
) {
  const expires = search.get('expires') ?? '';
  const sig = search.get('sig') ?? '';
  if (
    !referenceId.test(id) ||
    !/^\d{10}$/.test(expires) ||
    Number(expires) <= Math.floor(Date.now() / 1000) ||
    !signatureFormat.test(sig)
  ) {
    return null;
  }
  const bucket = getPrivateImageBucket();
  if (!bucket) return null;

  const valid = await crypto.subtle.verify(
    'HMAC',
    await signingKey(),
    Buffer.from(sig, 'hex'),
    encoder.encode(`${id}/${expires}`)
  );
  return valid ? bucket.get(`input/${id}`) : null;
}
