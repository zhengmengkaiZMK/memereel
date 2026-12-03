import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ImageGenerator } from '@/shared/blocks/generator';
import {
  GeneratorFacts,
  type GeneratorFactsCopy,
} from '@/shared/blocks/memereel/generator-facts';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({ metadataKey: 'ai.image.metadata', canonicalUrl: '/ai-image-generator' });

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('ai.image');
  const facts = t.raw('facts') as GeneratorFactsCopy & { outputAlt: string };
  return (
    <main className="meme-wrap meme-studio">
      <h1 className="meme-studio-title">{t('page.title')}</h1>
      <ImageGenerator srOnlyTitle={t.raw('generator.title')} />
      <GeneratorFacts
        copy={facts}
        templateHref="/templates/flower-bouquet-with-face-ai-template"
        media={
          <img
            src="/media/templates/flower-bouquet-with-face.webp"
            alt={facts.outputAlt}
            width={480}
            height={640}
          />
        }
      />
    </main>
  );
}
