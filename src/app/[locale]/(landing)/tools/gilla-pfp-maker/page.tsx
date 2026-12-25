import { setRequestLocale } from 'next-intl/server';

import { locales } from '@/config/locale';
import { getMetadata } from '@/shared/lib/seo';

import {
  GILLA_PAGE,
  GILLA_TOOL_PATH,
  toGillaLang,
} from '@/shared/blocks/tools/gilla-pfp-maker/content';
import { GillaPage } from '@/shared/blocks/tools/gilla-pfp-maker/gilla-page';
import { gillaJsonLd } from '@/shared/blocks/tools/gilla-pfp-maker/schema';

type RouteProps = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: RouteProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = toGillaLang(locale);
  const copy = GILLA_PAGE[lang];
  return getMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    keywords: 'gilla pfp maker',
    canonicalUrl: GILLA_TOOL_PATH,
    imageUrl: '/media/tools/gilla-pfp-maker/og.png',
  })({ params });
}

export default async function GillaPfpMakerPage({ params }: RouteProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = toGillaLang(locale);

  return (
    <main className="gilla-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(gillaJsonLd(lang)).replace(/</g, '\\u003c'),
        }}
      />
      <GillaPage lang={lang} />
    </main>
  );
}
