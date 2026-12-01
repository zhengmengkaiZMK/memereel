import { getCloudflareContext } from '@opennextjs/cloudflare';

import { envConfigs } from '@/config';
import { isCloudflareWorker } from '@/shared/lib/env';

const referenceLifetimeSeconds = 60 * 60;
const referenceId = /^[a-f0-9-]{36}\.(?:jpg|png|webp)$/;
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
    httpMetadata?: { contentType?: string };
  } | null>;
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

export async function uploadPrivateReference(
  bucket: PrivateImageBucket,
  file: File,
  extension: string
) {
  const id = `${crypto.randomUUID()}.${extension}`;
  const expires = Math.floor(Date.now() / 1000) + referenceLifetimeSeconds;
  const mac = await crypto.subtle.sign(
    'HMAC',
    await signingKey(),
    encoder.encode(`${id}/${expires}`)
  );
  const url = new URL(`/api/storage/reference/${id}`, envConfigs.app_url);
  url.searchParams.set('expires', String(expires));
  url.searchParams.set('sig', Buffer.from(mac).toString('hex'));

  await bucket.put(`input/${id}`, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });
  return { url: url.href, key: id, filename: file.name, deduped: false };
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
