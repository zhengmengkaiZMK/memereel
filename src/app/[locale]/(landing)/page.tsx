import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Clapperboard, ImagePlus, Layers3 } from 'lucide-react';

import { envConfigs } from '@/config';
import { Link } from '@/core/i18n/navigation';
import { getMetadata } from '@/shared/lib/seo';

export const generateMetadata = getMetadata({ metadataKey: 'site.home', canonicalUrl: '/' });

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('site.home');
  const origin = envConfigs.app_url;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'MemeReel', url: origin, logo: `${origin}/logo.svg` },
      { '@type': 'WebSite', '@id': `${origin}/#website`, name: 'MemeReel', url: origin, inLanguage: ['en', 'zh'], publisher: { '@id': `${origin}/#organization` } },
    ],
  };
  const tools = [
    { key: 'motion', href: '/ai-video-generator', icon: Clapperboard },
    { key: 'still', href: '/ai-image-generator', icon: ImagePlus },
    { key: 'reference', href: '/reference-studio', icon: Layers3 },
  ] as const;
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <section className="meme-wrap meme-hero">
        <div>
          <h1>{t('headline')}<br /><em>{t('accent')}</em></h1>
          <p>{t('description')}</p>
          <div className="meme-actions">
            <Link className="meme-button" href="/ai-video-generator">{t('cta')}</Link>
            <Link className="meme-button meme-button-plain" href="/ai-image-generator">{t('secondary')}</Link>
          </div>
        </div>
        <figure className="meme-cover">
          <img src="/studio-cover.jpg" alt={t('imageAlt')} width={1280} height={960} fetchPriority="high" />
          <figcaption>{t('caption')}</figcaption>
        </figure>
      </section>
      <section className="meme-section">
        <div className="meme-wrap">
          <h2>{t('workflows')}</h2>
          <div className="meme-tools">
            {tools.map(({ key, href, icon: Icon }) => (
              <Link className="meme-tool" href={href} key={key}>
                <Icon aria-hidden="true" />
                <h3>{t(`${key}.title`)}</h3>
                <p>{t(`${key}.description`)}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
