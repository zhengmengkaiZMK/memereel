import '@/config/style/global.css';
import '@/config/style/memereel.css';
import '@/config/style/memereel-admin.css';

import { Suspense } from 'react';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import NextTopLoader from 'nextjs-toploader';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { readRuntimeEnv } from '@/config/site-url';
import { routing } from '@/core/i18n/config';
import { ThemeProvider } from '@/core/theme/provider';
import { UtmCapture } from '@/shared/blocks/common/utm-capture';
import { GaEvents } from '@/shared/blocks/common/ga-events';
import { AdsConversionListener } from '@/shared/blocks/common/ads-conversion-listener';
import { Toaster } from '@/shared/components/ui/sonner';
import { AppContextProvider } from '@/shared/contexts/app';
import { getMetadata } from '@/shared/lib/seo';
import { getAllConfigs } from '@/shared/models/config';
import { getAdsService } from '@/shared/services/ads';
import { getAffiliateService } from '@/shared/services/affiliate';
import { getAnalyticsService } from '@/shared/services/analytics';
import { getCustomerService } from '@/shared/services/customer_service';
import { ShareAttribution } from '@/shared/blocks/share/attribution';

// Fonts are self-hosted locally (src/fonts/) to avoid build-time
// network dependency on Google Fonts, which can stall builds.
const inter = localFont({
  src: '../../fonts/inter-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-sans',
  display: 'swap',
  preload: true,
});

const manrope = localFont({
  src: '../../fonts/manrope-latin.woff2',
  weight: '600 800',
  variable: '--font-meme-headline',
  display: 'swap',
  preload: false,
});

const merriweather = localFont({
  src: '../../fonts/merriweather-latin.woff2',
  weight: '300 900',
  variable: '--font-serif',
  display: 'swap',
  // Body copy uses Inter. Serif and mono are rare (sale countdown, charts),
  // so preloading them only adds render-blocking requests.
  preload: false,
});

const jetbrainsMono = localFont({
  src: '../../fonts/jetbrains-mono-latin.woff2',
  weight: '100 800',
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});

export const generateMetadata = getMetadata();

// Keep cached HTML and canonical URLs independent of cookies and Accept-Language.
// Run before paint on unprefixed document loads only. Locale links always win.
// Also stash external document.referrer in sessionStorage before location.replace(),
// because client-side redirect turns document.referrer into our own origin on the target page.
const browserLanguage = `(() => {
  try {
    if (document.referrer) {
      const refHost = new URL(document.referrer).hostname.replace(/^www\\./, '');
      const curHost = location.hostname.replace(/^www\\./, '');
      if (refHost && refHost !== curHost && !sessionStorage.getItem('mr_entry_referrer')) {
        sessionStorage.setItem('mr_entry_referrer', document.referrer);
      }
    }
  } catch {}
  const supported = ${JSON.stringify(locales)};
  const { pathname, search, hash } = location;
  if (supported.includes(pathname.split('/')[1])) return;
  let preferred;
  try { preferred = localStorage.getItem('locale'); } catch {}
  if (!preferred) preferred = document.cookie.split('; ').find(value => value.startsWith('NEXT_LOCALE='))?.split('=')[1];
  const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
  const language = supported.includes(preferred) ? preferred : candidates
    .map(tag => tag.toLowerCase().split(/[-_]/)[0])
    .find(lang => supported.includes(lang));
  if (language && language !== ${JSON.stringify(defaultLocale)}) {
    location.replace('/' + language + (pathname === '/' ? '' : pathname) + search + hash);
  }
})();`;

// Site-wide ISR (default 5 min): enumerating the [locale] segment lets Next
// prerender every static-compatible page at build time and serve cached HTML
// via the OpenNext R2 incremental cache, instead of full SSR per request.
// Pages that use dynamic APIs (cookies()/headers(), session reads) bail out
// to on-demand rendering automatically at build time — no behavior change
// for dashboard/auth/payment routes.
// Marketing pages read configs through unstable_cache (3 min), so displayed
// prices may lag admin edits by up to ~5 min; billing paths still read fresh
// configs.
export const revalidate = 300;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const isProduction = process.env.NODE_ENV === 'production';
  const isDebug = process.env.NEXT_PUBLIC_DEBUG === 'true';

  // Public site id from the PVUV snippet. The worker var can override it.
  // The fallback stays in the source so statically rendered HTML still
  // includes the tag when the build environment has no runtime var.
  const pvuvSite =
    isProduction || isDebug ? readRuntimeEnv('PVUV_SITE') || 'cMf8JRJC' : undefined;

  let adsMetaTags = null;
  let adsHeadScripts = null;
  let adsBodyScripts = null;

  let analyticsMetaTags = null;
  let analyticsHeadScripts = null;
  let analyticsBodyScripts = null;

  let affiliateMetaTags = null;
  let affiliateHeadScripts = null;
  let affiliateBodyScripts = null;

  let customerServiceMetaTags = null;
  let customerServiceHeadScripts = null;
  let customerServiceBodyScripts = null;

  if (isProduction || isDebug) {
    const configs = await getAllConfigs();

    const [adsService, analyticsService, affiliateService, customerService] =
      await Promise.all([
        getAdsService(configs),
        getAnalyticsService(configs),
        getAffiliateService(configs),
        getCustomerService(configs),
      ]);

    adsMetaTags = adsService.getMetaTags();
    adsHeadScripts = adsService.getHeadScripts();
    adsBodyScripts = adsService.getBodyScripts();

    analyticsMetaTags = analyticsService.getMetaTags();
    analyticsHeadScripts = analyticsService.getHeadScripts();
    analyticsBodyScripts = analyticsService.getBodyScripts();

    affiliateMetaTags = affiliateService.getMetaTags();
    affiliateHeadScripts = affiliateService.getHeadScripts();
    affiliateBodyScripts = affiliateService.getBodyScripts();

    customerServiceMetaTags = customerService.getMetaTags();
    customerServiceHeadScripts = customerService.getHeadScripts();
    customerServiceBodyScripts = customerService.getBodyScripts();
  }

  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={`${inter.variable} ${manrope.variable} ${merriweather.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {locale === defaultLocale && (
          <script dangerouslySetInnerHTML={{ __html: browserLanguage }} />
        )}
        <link rel="icon" href={envConfigs.app_favicon} />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="legit-verify" content="legit-O3VdSwUBTL5wSBwFUNNtN6DwoXJJ" />

        {adsMetaTags}
        {adsHeadScripts}

        {analyticsMetaTags}
        {analyticsHeadScripts}

        {affiliateMetaTags}
        {affiliateHeadScripts}

        {customerServiceMetaTags}
        {customerServiceHeadScripts}
        {pvuvSite && <script defer src="https://www.pvuv.ai/f.js" data-site={pvuvSite} data-api="https://in.pvuv.ai" />}


      </head>
      <body suppressHydrationWarning className="overflow-x-hidden">
        <NextTopLoader
          color="var(--meme-accent)"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
        />

        <UtmCapture />
        <GaEvents />
        <AdsConversionListener />

        <NextIntlClientProvider>
          <ThemeProvider>
            <AppContextProvider>
              <Suspense fallback={null}>
                <ShareAttribution />
              </Suspense>
              {children}
              <Toaster position="top-center" richColors />
            </AppContextProvider>
          </ThemeProvider>
        </NextIntlClientProvider>

        {adsBodyScripts}
        {analyticsBodyScripts}
        {affiliateBodyScripts}
        {customerServiceBodyScripts}
      </body>
    </html>
  );
}
