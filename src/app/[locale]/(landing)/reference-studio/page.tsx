import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { ReferenceStudio } from '@/shared/blocks/reference-studio/studio';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({ metadataKey: 'site.referenceStudio', canonicalUrl: '/reference-studio', noIndex: true, follow: true });

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('site');
  return (
    <main className="meme-wrap meme-studio">
      <div className="meme-intro">
        <h1>{t('reference')}</h1>
        <p>{t('referenceStudio.description')}</p>
        <Link className="meme-button meme-button-plain" href="/ai-video-generator">{t('video')}</Link>
      </div>
      <ReferenceStudio />
    </main>
  );
}
