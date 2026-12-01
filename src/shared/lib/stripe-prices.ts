export function getStripePriceId(
  rawMapping: string | undefined,
  productId: string,
  currency: string
): string {
  if (!rawMapping?.trim()) return '';

  const mapping: unknown = JSON.parse(rawMapping);
  if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) {
    throw new Error('Stripe Price IDs must be a JSON object');
  }

  const prices = mapping as Record<string, unknown>;
  const currencyKey = `${productId}_${currency.toLowerCase()}`;
  const priceId = Object.hasOwn(prices, currencyKey)
    ? prices[currencyKey]
    : Object.hasOwn(prices, productId)
      ? prices[productId]
      : undefined;
  if (priceId === undefined) return '';
  if (
    typeof priceId !== 'string' ||
    !/^price_[a-z0-9]+$/i.test(priceId.trim())
  ) {
    throw new Error('Invalid Stripe Price ID for the selected plan');
  }
  return priceId.trim();
}
