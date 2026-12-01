import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MusicGenerator } from '@/shared/blocks/generator';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({ metadataKey: 'ai.music.metadata', canonicalUrl: '/ai-music-generator', noIndex: true, follow: true });

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('ai.music');
  return (
    <main className="meme-wrap meme-studio">
      <div className="meme-intro"><h1>{t('page.title')}</h1><p>{t('page.description')}</p></div>
      <MusicGenerator srOnlyTitle={t.raw('generator.title')} />
    </main>
  );
}
