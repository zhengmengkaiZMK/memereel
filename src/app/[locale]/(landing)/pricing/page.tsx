import { setRequestLocale } from 'next-intl/server';

import { PricingView } from '@/shared/blocks/memereel/pricing-view';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({ metadataKey: 'pages.pricing.metadata', canonicalUrl: '/pricing' });

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PricingView locale={locale} />;
}
