import { getTranslations, setRequestLocale } from 'next-intl/server';
import { VideoGenerator } from '@/shared/blocks/generator';
import {
  GeneratorFacts,
  type GeneratorFactsCopy,
} from '@/shared/blocks/memereel/generator-facts';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({ metadataKey: 'ai.video.metadata', canonicalUrl: '/ai-video-generator' });

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('ai.video');
  const facts = t.raw('facts') as GeneratorFactsCopy;
  return (
    <main className="meme-wrap meme-studio">
      <div className="meme-intro"><h1>{t('page.title')}</h1><p>{t('page.description')}</p></div>
      <GeneratorFacts
        copy={facts}
        templateHref="/templates/never-let-her-pay-ai-template"
        media={
          <video
            src="/media/templates/never-let-her-pay.mp4"
            poster="/media/templates/never-let-her-pay.webp"
            controls
            muted
            playsInline
            preload="metadata"
            width={360}
            height={640}
          />
        }
      />
      <VideoGenerator srOnlyTitle={t.raw('generator.title')} />
    </main>
  );
}
