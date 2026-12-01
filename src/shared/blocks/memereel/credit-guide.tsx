import { getFormatter, getTranslations } from 'next-intl/server';

import { formatPackPrice } from '@/shared/lib/pricing-plans';
import type { getVideoCostTable } from '@/shared/lib/video-cost';
import { videoCreditCost, videosAtCost } from '@/shared/lib/video-yield';
import type { PricingItem } from '@/shared/types/blocks/pricing';

export async function CreditGuide({
  table,
  packs,
}: Readonly<{
  table: ReturnType<typeof getVideoCostTable>;
  packs: PricingItem[];
}>) {
  const [t, format] = await Promise.all([
    getTranslations('memeCatalog.pricing'),
    getFormatter(),
  ]);
  const baseline = table.find(({ resolution }) => resolution === '720p')!;
  const baselineCost = videoCreditCost(table, '720p', 15);

  return (
    <div className="meme-credit-panels">
      <div className="meme-credit-table">
        <h3>{t('usageTitle')}</h3>
        <p>{t('guideDescription', { baseline: baselineCost })}</p>
        <div
          className="meme-credit-scroll"
          role="region"
          aria-label={t('usageTitle')}
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                <th scope="col">{t('resolution')}</th>
                <th scope="col">{t('perSecond')}</th>
                <th scope="col">{t('fifteenSecond')}</th>
              </tr>
            </thead>
            <tbody>
              {table.map(({ resolution, rate, costs }) => (
                <tr key={resolution}>
                  <th scope="row">{resolution}</th>
                  <td>{format.number(rate)}</td>
                  <td>
                    {t('credits', {
                      count: costs.find(({ duration }) => duration === 15)!
                        .credits,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="meme-credit-table">
        <h3>{t('estimate')}</h3>
        <p>
          {t('packGuide', {
            seconds: format.number(1 / baseline.rate, {
              maximumFractionDigits: 3,
            }),
            rate: format.number(baseline.rate),
            baseline: baselineCost,
          })}
        </p>
        <div
          className="meme-credit-scroll"
          role="region"
          aria-label={t('estimate')}
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                {[
                  'packName',
                  'priceUsd',
                  'creditsLabel',
                  'estimateColumn',
                  'expiry',
                  'failed',
                ].map((key) => (
                  <th scope="col" key={key}>
                    {t(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {packs.map(
                ({ product_id, title, credits = 0, amount, list_amount }) => (
                  <tr key={product_id}>
                    <th scope="row">{title}</th>
                    <td>
                      {list_amount && list_amount > amount ? (
                        <span className="meme-credit-offer">
                          <span>
                            {formatPackPrice(list_amount)}{' '}
                            <small>{t('listPrice')}</small>
                          </span>
                          <strong>
                            {formatPackPrice(amount)}{' '}
                            <small>{t('salePrice')}</small>
                          </strong>
                        </span>
                      ) : (
                        formatPackPrice(amount)
                      )}
                    </td>
                    <td>{format.number(credits)}</td>
                    <td>
                      {format.number(videosAtCost(credits, baselineCost))}
                    </td>
                    <td>{t('noExpiry')}</td>
                    <td>{t('creditReturn')}</td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
