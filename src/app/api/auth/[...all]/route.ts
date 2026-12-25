import { toNextJsHandler } from 'better-auth/next-js';

import { getAuth } from '@/core/auth';
import { isCloudflareWorker } from '@/shared/lib/env';
import { enforceMinIntervalRateLimit } from '@/shared/lib/rate-limit';

function isGetSessionPath(request: Request): boolean {
  try {
    return new URL(request.url).pathname.endsWith('/api/auth/get-session');
  } catch {
    return false;
  }
}

/**
 * Fast path for anonymous visitors checking `/api/auth/get-session`:
 * better-auth always identifies sessions via a `better-auth.session_token`
 * cookie (optionally prefixed with `__Secure-` / `__Host-`). When no
 * better-auth cookie is sent at all, skip D1 config loading and betterAuth()
 * initialization (~1.3s on Workers) and return `null` directly.
 */
function fastAnonymousSessionResponse(request: Request): Response | null {
  if (!isGetSessionPath(request)) return null;
  // Let requests with bearer auth or any better-auth cookie run through full auth.
  if (request.headers.get('authorization')) return null;
  const cookie = request.headers.get('cookie') || '';
  if (/better-auth\./i.test(cookie)) return null;

  return new Response('null', {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, no-store',
    },
  });
}

function maybeRateLimitGetSession(request: Request): Response | null {
  // better-auth session endpoint is served under this catch-all route.
  if (isCloudflareWorker || !isGetSessionPath(request)) {
    return null;
  }

  const intervalMs =
    Number(process.env.AUTH_GET_SESSION_MIN_INTERVAL_MS) ||
    // default: 800ms (enough to stop request storms but still responsive)
    800;

  return enforceMinIntervalRateLimit(request, {
    intervalMs,
    keyPrefix: 'auth-get-session',
  });
}

export async function POST(request: Request) {
  const limited = maybeRateLimitGetSession(request);
  if (limited) {
    return limited;
  }

  const auth = await getAuth();
  const handler = toNextJsHandler(auth.handler);
  return handler.POST(request);
}

export async function GET(request: Request) {
  const fastAnonymous = fastAnonymousSessionResponse(request);
  if (fastAnonymous) {
    return fastAnonymous;
  }

  const limited = maybeRateLimitGetSession(request);
  if (limited) {
    return limited;
  }

  const auth = await getAuth();
  const handler = toNextJsHandler(auth.handler);
  return handler.GET(request);
}
