import { respData, respErr } from '@/shared/lib/resp';
import { getPublicConfigs, type Configs } from '@/shared/models/config';

// Short-lived per-isolate cache (30s): prevents every single page view from
// doing a cold D1 round-trip (~550ms) while keeping admin config updates
// reflected in the browser within 30 seconds. Server-side generation and
// checkout still call getAllConfigs(true) directly.
const PUBLIC_CONFIGS_TTL_MS = 30_000;
let cachedPublicConfigs: { data: Configs; expiresAt: number } | null = null;
let inFlightPublicConfigs: Promise<Configs> | null = null;

async function readPublicConfigsShortCached(): Promise<Configs> {
  const now = Date.now();
  if (cachedPublicConfigs && cachedPublicConfigs.expiresAt > now) {
    return cachedPublicConfigs.data;
  }
  if (!inFlightPublicConfigs) {
    inFlightPublicConfigs = getPublicConfigs(true)
      .then((data) => {
        cachedPublicConfigs = { data, expiresAt: Date.now() + PUBLIC_CONFIGS_TTL_MS };
        return data;
      })
      .finally(() => {
        inFlightPublicConfigs = null;
      });
  }
  return inFlightPublicConfigs;
}

export async function POST(_req: Request) {
  try {
    const configs = await readPublicConfigsShortCached();

    return respData(configs);
  } catch (e: any) {
    console.log('get configs failed', e);
    return respErr(e.message);
  }
}
