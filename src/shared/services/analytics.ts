import {
  AnalyticsManager,
  ClarityAnalyticsProvider,
  GoogleAnalyticsProvider,
  GoogleAdsProvider,
  OpenPanelAnalyticsProvider,
  PlausibleAnalyticsProvider,
  VercelAnalyticsProvider,
} from '@/extensions/analytics';
import { Configs, getAllConfigs } from '@/shared/models/config';

/**
 * get analytics manager with configs
 */
export function getAnalyticsManagerWithConfigs(configs: Configs) {
  const analytics = new AnalyticsManager();

  // google analytics
  if (configs.google_analytics_id) {
    analytics.addProvider(
      new GoogleAnalyticsProvider({ gaId: configs.google_analytics_id })
    );
  }

  const container = process.env.NEXT_PUBLIC_GOOGLE_ADS_GTM_ID || '';
  const pageView = process.env.NEXT_PUBLIC_GOOGLE_ADS_PAGEVIEW || '';
  if (/^GTM-[A-Z0-9]+$/.test(container)) {
    analytics.addProvider(new GoogleAdsProvider(container, /^AW-\d+\/[a-zA-Z0-9_-]+$/.test(pageView) ? pageView : undefined));
  }

  // clarity
  if (configs.clarity_id) {
    analytics.addProvider(
      new ClarityAnalyticsProvider({ clarityId: configs.clarity_id })
    );
  }

  // plausible (new per-account pa-XXXX.js snippet; only the script src is
  // required — the domain is baked into the script URL)
  if (configs.plausible_src) {
    analytics.addProvider(
      new PlausibleAnalyticsProvider({
        src: configs.plausible_src,
        domain: configs.plausible_domain,
      })
    );
  }

  // openpanel
  if (configs.openpanel_client_id) {
    analytics.addProvider(
      new OpenPanelAnalyticsProvider({
        clientId: configs.openpanel_client_id,
      })
    );
  }

  // vercel analytics
  if (configs.vercel_analytics_enabled === 'true') {
    analytics.addProvider(new VercelAnalyticsProvider({ mode: 'auto' }));
  }

  return analytics;
}

/**
 * global analytics service
 */
let analyticsService: AnalyticsManager | null = null;

/**
 * get analytics service instance
 */
export async function getAnalyticsService(
  configs?: Configs
): Promise<AnalyticsManager> {
  if (!configs) {
    configs = await getAllConfigs();
  }
  analyticsService = getAnalyticsManagerWithConfigs(configs);

  return analyticsService;
}
