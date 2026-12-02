import type { PricingItem } from '@/shared/types/blocks/pricing';

export const CREDIT_PACK_PRODUCT_IDS = [
  'credits-once-starter',
  'credits-once-popular',
  'credits-once-creator',
  'credits-once-max',
] as const;

export function isCreditPackProduct(productId: string) {
  return (CREDIT_PACK_PRODUCT_IDS as readonly string[]).includes(productId);
}

export function isStarterPlan(productId: string) {
  const id = productId.toLowerCase();
  return id === 'credits-once-starter' || id.startsWith('starter-');
}

export function planSettingName(
  productId: string,
  field: 'amount' | 'price' | 'credits'
) {
  return `pricing_plan_${productId.replace(/-/g, '_')}_${field}`;
}

export function formatPackPrice(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount / 100);
}

function positiveInteger(value: string | undefined) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : undefined;
}

export function applyPlanOverrides(
  item: PricingItem,
  configs: Record<string, string>
): PricingItem {
  const amount =
    positiveInteger(configs[planSettingName(item.product_id, 'amount')]) ??
    item.amount;
  const credits =
    positiveInteger(configs[planSettingName(item.product_id, 'credits')]) ??
    item.credits;

  if (isCreditPackProduct(item.product_id)) {
    return {
      ...item,
      amount,
      credits,
      price: formatPackPrice(amount),
      original_price:
        item.list_amount && amount < item.list_amount
          ? formatPackPrice(item.list_amount)
          : undefined,
    };
  }

  return {
    ...item,
    amount,
    credits,
    price: configs[planSettingName(item.product_id, 'price')] || item.price,
  };
}

export function getPackDiscount(item: PricingItem) {
  return item.currency.toLowerCase() === 'usd' &&
    item.list_amount &&
    item.amount < item.list_amount
    ? Math.round((100 * (item.list_amount - item.amount)) / item.list_amount)
    : 0;
}
