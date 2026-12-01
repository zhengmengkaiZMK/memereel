import { setRequestLocale } from 'next-intl/server';

import { PricingView } from '@/shared/blocks/memereel/pricing-view';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({ metadataKey: 'site.subscriptions', canonicalUrl: '/subscribe', noIndex: true, follow: true });

export default async function SubscribePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PricingView locale={locale} mode="subscriptions" />;
}
