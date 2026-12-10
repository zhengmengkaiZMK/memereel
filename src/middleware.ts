import { NextRequest, NextResponse, type NextFetchEvent } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';
import createIntlMiddleware from 'next-intl/middleware';

import { routing } from '@/core/i18n/config';

const intlMiddleware = createIntlMiddleware(routing);

// AI assistants and search engines fetch the HTML and leave without running
// JavaScript, so the browser-side pvuv beacon never sees them. Only the server
// can report those fetches. Fire-and-forget in waitUntil: the report must never
// delay or fail the response the crawler gets.
const PVUV_CRAWLERS =
  /chatgpt-user|oai-searchbot|gptbot|perplexity-user|perplexitybot|claude-user|claude-searchbot|claudebot|bingbot|googlebot|applebot|duckduckbot|duckassistbot|yandexbot|meta-externalagent|bytespider/i;

function reportCrawlerHit(request: NextRequest, event: NextFetchEvent) {
  // Both come from the worker environment (PVUV_SITE in [vars], the token as a
  // secret). Missing config means the feature stays off rather than erroring.
  const site = process.env.PVUV_SITE;
  const token = process.env.PVUV_INGEST_TOKEN;
  if (!site || !token) return;

  const method = request.method;
  if (method !== 'GET' && method !== 'HEAD') return;

  const ua = request.headers.get('user-agent') ?? '';
  if (!PVUV_CRAWLERS.test(ua)) return;

  const { pathname } = request.nextUrl;
  // Machine endpoints are not pages. The matcher already drops /api and /_next;
  // this guards the day anyone loosens it.
  if (pathname.startsWith('/api') || pathname.startsWith('/_')) return;

  // cf-connecting-ip is the real client address on Workers; the others cover
  // local dev and any proxy in front. pvuv keeps it only long enough to check
  // the address against the crawler's published ranges.
  const ip =
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-real-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    undefined;

  try {
    event.waitUntil(
      fetch(`https://api.pvuv.ai/v1/sites/${site}/crawler_hits`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${token}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({ hits: [{ ua, path: pathname, ip, ts: Date.now() }] }),
        signal: AbortSignal.timeout(3000),
      }).catch(() => {})
    );
  } catch {
    // Reporting is best-effort. Never let it surface to the response path.
  }
}

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  reportCrawlerHit(request, event);

  // External sharing/scraping tools append a junk `__pvhp` tracking param to
  // our URLs. Nothing on the site reads it; it only spawns duplicate URLs that
  // GSC lists under "Alternate page with proper canonical tag". 301 to the
  // clean URL so the variants collapse into the canonical page. UTM params are
  // attribution-critical and must survive; only truly dead params go here.
  if (request.nextUrl.searchParams.has('__pvhp')) {
    const clean = new URL(request.nextUrl.href);
    clean.searchParams.delete('__pvhp');
    return NextResponse.redirect(clean, 301);
  }

  const { pathname } = request.nextUrl;

  // Resolve the locale before checking account routes.
  const firstSegment = pathname.split('/')[1];
  const hasLocale = routing.locales.includes(firstSegment as any);
  const barePath = hasLocale
    ? pathname.slice(firstSegment.length + 1) || '/'
    : pathname;

  // Handle internationalization next
  const intlResponse = intlMiddleware(request);

  // Extract locale from pathname
  const locale = firstSegment;
  const isValidLocale = hasLocale;
  const pathWithoutLocale = barePath;

  const isPrivate =
    pathWithoutLocale.startsWith('/admin') ||
    pathWithoutLocale.startsWith('/settings') ||
    pathWithoutLocale.startsWith('/activity') ||
    pathWithoutLocale.startsWith('/credits') ||
    pathWithoutLocale.startsWith('/checkout') ||
    pathWithoutLocale.startsWith('/sign-') ||
    pathWithoutLocale.startsWith('/auth') ||
    pathWithoutLocale.startsWith('/chat') ||
    pathWithoutLocale === '/verify-email' ||
    pathWithoutLocale === '/no-permission';

  // Pricing and subscribe read the session (top-up visibility). Do not CDN-cache them.
  const isPersonalized =
    pathWithoutLocale === '/pricing' ||
    pathWithoutLocale.startsWith('/pricing/') ||
    pathWithoutLocale === '/subscribe' ||
    pathWithoutLocale.startsWith('/subscribe/');

  const isSharePage = pathWithoutLocale === '/v' || pathWithoutLocale.startsWith('/v/');

  // Only check authentication for admin routes
  if (
    pathWithoutLocale.startsWith('/admin') ||
    pathWithoutLocale.startsWith('/settings') ||
    pathWithoutLocale.startsWith('/activity') ||
    pathWithoutLocale.startsWith('/credits')
  ) {
    // Check if session cookie exists
    const sessionCookie = getSessionCookie(request);

    // If no session token found, redirect to sign-in
    if (!sessionCookie) {
      const signInUrl = new URL(
        isValidLocale ? `/${locale}/sign-in` : '/sign-in',
        request.url
      );
      // Add the current path (including search params) as callback - use relative path for multi-language support
      const callbackPath = pathWithoutLocale + request.nextUrl.search;
      signInUrl.searchParams.set('callbackUrl', callbackPath);
      return NextResponse.redirect(signInUrl, {
        headers: {
          'Cache-Control': 'private, no-store',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }

    // For admin routes, we need to check RBAC permissions
    // Note: Full permission check happens in the page/API route level
    // This is a lightweight session check to prevent unauthorized access
    // The detailed permission check (admin.access and specific permissions)
    // will be done in the layout or individual pages using requirePermission()
  }

  intlResponse.headers.set('x-pathname', request.nextUrl.pathname);

  // Remove Set-Cookie from public pages to allow caching
  // We exclude admin, settings, activity, and auth pages from this behavior
  if (!isPrivate && !isPersonalized && !isSharePage) {
    intlResponse.headers.delete('Set-Cookie');

    // Public marketing HTML follows the 300-second revalidation window.
    // Not year-long: deploys replace hashed chunks, so a long HTML cache
    // serves stale documents that point at deleted files.
    // Authenticated, account, checkout, pricing, and subscribe stay uncached.
    const cacheControl = 'public, s-maxage=300, stale-while-revalidate=300';

    intlResponse.headers.set('Cache-Control', cacheControl);
    intlResponse.headers.set('CDN-Cache-Control', cacheControl);
    intlResponse.headers.set('Cloudflare-CDN-Cache-Control', cacheControl);
  }

  if (isPrivate || isSharePage) intlResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (isSharePage) {
    intlResponse.headers.set('Cache-Control', 'private, no-store');
    intlResponse.headers.set('CDN-Cache-Control', 'no-store');
    intlResponse.headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
  }

  // For all other routes (including /, /sign-in, /sign-up, /sign-out), just return the intl response
  return intlResponse;
}

export const config = {
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};
