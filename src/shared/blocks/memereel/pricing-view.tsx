import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { TopupCard } from '@/shared/blocks/reference-studio/topup';
import { isStarterPlan } from '@/shared/lib/pricing-plans';
import { getVideoCostTable } from '@/shared/lib/video-cost';
import { videoYieldFromCredits } from '@/shared/lib/video-yield';
import { getAllConfigs } from '@/shared/models/config';
import { getCurrentSubscription } from '@/shared/models/subscription';
import { getUserInfo } from '@/shared/models/user';
import { getCreditsPerUsd, getPricingPlans } from '@/shared/services/pricing';
import { Pricing } from '@/themes/default/blocks/pricing';

import { CreditGuide } from './credit-guide';
import { CreateCallout, MemeFaq } from './home-sections';

type PricingViewProps = Readonly<{
  locale: string;
  mode?: 'home' | 'pricing' | 'subscriptions';
}>;

export async function PricingView({
  locale,
  mode = 'pricing',
}: PricingViewProps) {
  const home = mode === 'home';
  const subscriptions = mode === 'subscriptions';
  const [t, pricing, allPlans, configs, user] = await Promise.all([
    getTranslations('memeCatalog.pricing'),
    getTranslations('pages.pricing'),
    getPricingPlans(locale, { fresh: !home }),
    getAllConfigs(!home),
    home ? undefined : getUserInfo(),
  ]);
  const currentSubscription = user
    ? await getCurrentSubscription(user.id)
    : undefined;
  const table = getVideoCostTable(configs);
  const packs = allPlans.filter((item) => item.interval === 'one-time');
  const items = allPlans
    .filter((item) =>
      home
        ? item.interval === 'one-time'
        : !subscriptions || item.interval !== 'one-time'
    )
    .map((item) => {
      const credits = item.credits ?? 0;
      const { baselineCost, atBaseline } = videoYieldFromCredits(
        credits,
        table
      );
      const once = item.interval === 'one-time';

      return {
        ...item,
        features: [
          t(
            once
              ? 'grantOnce'
              : item.interval === 'year'
                ? 'grantYear'
                : 'grantMonth',
            { count: credits }
          ),
          t('videoCount', { count: atBaseline, baseline: baselineCost }),
          t('clipAccess'),
          t(isStarterPlan(item.product_id) ? 'standard' : 'hd'),
          ...(once ? [t('renderQueue'), t('buyMore')] : []),
        ],
      };
    });
  const pricingSection = pricing.raw('page.sections.pricing');
  const groups = (pricingSection.groups as { name: string; title: string }[])
    .filter(({ name }) =>
      home ? name === 'once' : !subscriptions || name !== 'once'
    )
    .map((group) =>
      home && group.name === 'once' ? { ...group, description: '' } : group
    )
    .sort((a, b) => Number(b.name === 'once') - Number(a.name === 'once'));

  const heading = home ? (
    <div className="meme-section-heading meme-heading-center">
      <h2 id="plans-title">{t('homeTitle')}</h2>
      <p>
        {t.rich('homeBilling', {
          pricing: (chunks) => <Link href="/pricing">{chunks}</Link>,
        })}
      </p>
    </div>
  ) : (
    <div className="meme-intro meme-heading-center">
      <h1 id="plans-title">{t(subscriptions ? 'subsTitle' : 'title')}</h1>
      <p>{t(subscriptions ? 'subsDescription' : 'description')}</p>
      {subscriptions && (
        <Link className="meme-text-link" href="/pricing">
          {t('once')} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );

  const content = (
    <>
      <section
        className={`meme-wrap ${home ? 'meme-section' : 'meme-pricing-page'}`}
        aria-labelledby="plans-title"
      >
        {heading}
        <Pricing
          section={{
            ...pricingSection,
            title: '',
            description: '',
            groups,
            items,
          }}
          currentSubscription={currentSubscription ?? undefined}
          initialGroup={subscriptions ? undefined : 'once'}
          className="meme-pricing"
        />
      </section>
      <section
        className="meme-wrap meme-section"
        id="credits"
        aria-labelledby="credit-guide"
      >
        <div className="meme-section-heading">
          <h2 id="credit-guide">{t('guideTitle')}</h2>
        </div>
        <CreditGuide table={table} packs={packs} />
        <div className="meme-pricing-more">
          <Link
            className="meme-text-link"
            href={home || subscriptions ? '/pricing' : '#pricing'}
          >
            {t('details')} <ArrowRight size={16} />
          </Link>
        </div>
        {currentSubscription && (
          <TopupCard rate={getCreditsPerUsd(configs)} hasSubscription />
        )}
      </section>
      {!home && (
        <>
          <MemeFaq pricing />
          <CreateCallout />
        </>
      )}
    </>
  );

  return home ? content : <main>{content}</main>;
}
