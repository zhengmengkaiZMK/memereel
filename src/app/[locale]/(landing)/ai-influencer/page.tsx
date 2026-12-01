import { Film, ImagePlus } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({
  metadataKey: 'memeCatalog.influencer.metadata',
  canonicalUrl: '/ai-influencer',
  noIndex: true,
  follow: true,
});

export default async function InfluencerPage({
  params,
}: Readonly<{ params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('memeCatalog.influencer');

  return (
    <main className="meme-wrap meme-library">
      <div className="meme-intro">
        <h1>{t('title')}</h1>
        <p>{t('description')}</p>
        <div className="meme-actions">
          <Link className="meme-button" href="/ai-image-generator">
            <ImagePlus size={18} />
            {t('image')}
          </Link>
          <Link className="meme-button meme-button-plain" href="/templates">
            <Film size={18} />
            {t('video')}
          </Link>
        </div>
      </div>
    </main>
  );
}
