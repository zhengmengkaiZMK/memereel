import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';
import { withRegionalCache } from '@opennextjs/cloudflare/overrides/incremental-cache/regional-cache';

export default defineCloudflareConfig({
  // R2-backed incremental cache wrapped with Cloudflare's regional Cache API:
  // cache hits serve from the local PoP (~10-30ms) instead of crossing the
  // network to R2 on every request, while refreshing from R2 lazily in the
  // background so admin updates still propagate cleanly.
  incrementalCache: withRegionalCache(r2IncrementalCache, {
    mode: 'long-lived',
    shouldLazilyUpdateOnCacheHit: true,
  }),
});

