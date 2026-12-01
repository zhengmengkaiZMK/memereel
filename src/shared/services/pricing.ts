import { getTranslations } from 'next-intl/server';

import { applyPlanOverrides, CREDIT_PACK_PRODUCT_IDS } from '@/shared/lib/pricing-plans';
import { getAllConfigs, type Configs } from '@/shared/models/config';
import { PricingItem } from '@/shared/types/blocks/pricing';

export const CREDITS_TOPUP_PRODUCT_ID = 'credits_topup';

export const DEFAULT_CREDITS_PER_USD = 12;

export { isCreditPackProduct } from '@/shared/lib/pricing-plans';

// plan settings editable in the admin backend (tab: payment, group: pricing)
export const PLAN_SETTING_NAMES = [
  'starter-monthly',
  'plus-monthly',
  'pro-monthly',
  'starter-yearly',
  'plus-yearly',
  'pro-yearly',
  ...CREDIT_PACK_PRODUCT_IDS,
] as const;

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : null;
}

/**
 * Read pricing plans from the locale JSON, then apply admin-configured
 * overrides (amount / price / credits) stored in the config table.
 * Always use this on the server side — including the checkout API —
 * so the charged amount always matches what the page displays.
 */
export async function getPricingPlans(
  locale: string,
  options?: { fresh?: boolean }
): Promise<PricingItem[]> {
  const t = await getTranslations({ locale, namespace: 'pages.pricing' });
  const items = t.raw('page.sections.pricing.items') as PricingItem[];
  if (!Array.isArray(items)) return [];

  // Default is a fresh read so checkout charges the admin price immediately.
  // Marketing HTML passes { fresh: false } and uses the 3-minute config cache.
  const configs = await getAllConfigs(options?.fresh !== false);
  return items.map((item) => applyPlanOverrides(item, configs));
}

/**
 * Credit top-up rate: how many credits 1 USD buys. Editable in the admin
 * backend (`pricing_credits_per_usd`), defaults to 12.
 */
export function getCreditsPerUsd(configs: Configs): number {
  const rate = toNumber(configs.pricing_credits_per_usd);
  return rate ?? DEFAULT_CREDITS_PER_USD;
}

export async function getCreditsPerUsdFromConfigs(): Promise<number> {
  const configs = await getAllConfigs();
  return getCreditsPerUsd(configs);
}
