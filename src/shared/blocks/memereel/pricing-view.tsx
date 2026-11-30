import { getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { TopupCard } from '@/shared/blocks/reference-studio/topup';
import { getVideoCostTable } from '@/shared/lib/video-cost';
import { getAllConfigs } from '@/shared/models/config';
import { getCurrentSubscription } from '@/shared/models/subscription';
import { getUserInfo } from '@/shared/models/user';
import { getCreditsPerUsd, getPricingPlans } from '@/shared/services/pricing';
import { Pricing } from '@/themes/default/blocks/pricing';

export async function PricingView({ locale, subscriptions = false }: { locale: string; subscriptions?: boolean }) {
  const t = await getTranslations('pages.pricing');
  const zh = locale === 'zh';
  const tr = (en: string, cn: string) => zh ? cn : en;
  const [allPlans, configs, user] = await Promise.all([getPricingPlans(locale), getAllConfigs(), getUserInfo()]);
  const currentSubscription = user ? await getCurrentSubscription(user.id) : undefined;
  const items = allPlans
    .filter((item) => subscriptions ? item.interval !== 'one-time' : item.interval === 'one-time')
    .map((item) => ({
      ...item,
      features: [tr(item.credits + ' credits', item.credits + ' 积分'), ...(item.features ?? [])],
    }));
  const groups = t.raw('page.sections.pricing.groups').filter((group: { name: string }) => subscriptions ? group.name !== 'once' : group.name === 'once');
  const rate = getCreditsPerUsd(configs);
  const table = getVideoCostTable(configs);

  return (
    <main className="meme-wrap">
      <div className="meme-intro">
        <h1>{subscriptions ? tr('Subscriptions', '订阅套餐') : tr('Credits for your next idea', '为下一次创作准备积分')}</h1>
        <p>{subscriptions ? tr('Choose a recurring credit allowance for your projects.', '选择适合创作频率的周期积分额度。') : tr('Buy credits once and use them when you create. Compare recurring plans if you generate regularly.', '购买一次，按需消耗积分。经常创作也可以选择订阅套餐。')}</p>
        <Link className="meme-button meme-button-plain" href={subscriptions ? '/pricing' : '/subscribe'}>
          {subscriptions ? tr('See credit packs', '查看一次性积分包') : tr('See subscriptions', '查看订阅套餐')}
        </Link>
      </div>
      <Pricing section={{ ...t.raw('page.sections.pricing'), title: '', description: '', groups, items }} currentSubscription={currentSubscription ?? undefined} className="meme-pricing" />
      <section className="meme-section" id="credits">
        <h2>{tr('How credits are used', '积分如何使用')}</h2>
        <p className="my-4">{tr('The generator quotes credits for your model, duration, and resolution before submission.', '提交前，生成器会根据模型、时长和分辨率显示所需积分。')}</p>
        <details className="mb-5">
          <summary>{tr('Standard video credit table', '标准视频积分表')}</summary>
          <pre className="mt-3 whitespace-pre-wrap">{table.map(({ resolution, costs }) => `${resolution} – ${costs.map(({ duration, credits }) => `${duration}s / ${credits}`).join(' · ')}`).join('\n')}</pre>
        </details>
        {currentSubscription && <TopupCard rate={rate} hasSubscription />}
      </section>
    </main>
  );
}
