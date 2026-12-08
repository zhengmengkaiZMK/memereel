const falCdn = 'https://v3b.fal.media';
const falStorage = 'https://rest.fal.ai/storage';

export const privateFalVideoAcl = { default: 'forbid', rules: [] } as const;

export function falVideoSource(value: unknown): URL | null {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    if (
      url.origin !== falCdn ||
      url.username ||
      url.password ||
      !/^\/files\/[a-z0-9/_%.-]+$/i.test(url.pathname)
    )
      return null;
    // Use only the server's credential, even for older stored signed URLs.
    url.search = '';
    url.hash = '';
    return url;
  } catch {
    return null;
  }
}

export async function createFalCdnToken(apiKey: string): Promise<string> {
  const response = await fetch(
    `${falStorage}/auth/token?storage_type=fal-cdn-v3`,
    {
      method: 'POST',
      headers: {
        Authorization: `Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expiration_seconds: 600 }),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 200);
    throw new Error(`fal storage token HTTP ${response.status}: ${detail}`);
  }
  const { token } = (await response.json()) as { token?: string };
  if (!token) throw new Error('fal storage token is missing');
  return token;
}

// Keep a short token per configured key within a long-running Worker isolate.
// Requests on Cloudflare still create their own outgoing fetches as needed.
let cached: { apiKey: string; token: string; refreshAt: number } | undefined;

export async function falVideoResponse(
  source: URL,
  apiKey: string,
  {
    method = 'GET',
    range,
  }: { method?: 'GET' | 'HEAD'; range?: string | null } = {}
): Promise<Response> {
  const file = falVideoSource(source.href);
  if (!file) throw new Error('Unsupported fal video source');
  const load = async (forceNewToken: boolean) => {
    if (forceNewToken) cached = undefined;
    const now = Date.now();
    if (cached?.apiKey !== apiKey || cached.refreshAt <= now) {
      cached = {
        apiKey,
        token: await createFalCdnToken(apiKey),
        refreshAt: now + 540_000,
      };
    }
    const token = cached.token;
    const headers = new Headers({
      Authorization: `Bearer ${token}`,
      Accept: 'video/mp4,*/*',
    });
    if (method === 'GET' && range && /^bytes=(?:\d+-\d*|-\d+)$/.test(range)) {
      headers.set('Range', range);
    }
    const response = await fetch(file, {
      method,
      headers,
      redirect: 'error',
    });
    if (
      (response.status === 401 || response.status === 403) &&
      cached?.token === token
    ) {
      cached = undefined;
    } else if (response.status === 401 || response.status === 403) {
      console.error(`[fal-video] cdn ${response.status} after fresh token for ${file.host}${file.pathname}`);
    }
    return response;
  };

  const first = await load(false);
  if (first.status !== 401 && first.status !== 403) return first;
  await first.body?.cancel().catch(() => undefined);
  return load(true);
}

export function setFalVideoAcl(source: URL, apiKey: string) {
  const url = falVideoSource(source.href);
  if (!url) throw new Error('Unsupported fal video source');
  const endpoint = new URL(`${falStorage}/files/acl`);
  endpoint.searchParams.set('url', url.href);
  return fetch(endpoint, {
    method: 'PUT',
    headers: {
      Authorization: `Key ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(privateFalVideoAcl),
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
}
