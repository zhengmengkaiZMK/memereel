import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { defaultLocale } from '@/config/locale';
import { indexableLocales } from './indexable-pages';

// get metadata for page component
export function getMetadata(
  options: {
    title?: string;
    description?: string;
    keywords?: string;
    metadataKey?: string;
    canonicalUrl?: string; // relative path or full url
    imageUrl?: string;
    appName?: string;
    noIndex?: boolean;
    follow?: boolean;
  } = {}
) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }) {
    const { locale } = await params;
    setRequestLocale(locale);

    // passed metadata
    const passedMetadata = {
      title: options.title,
      description: options.description,
      keywords: options.keywords,
    };

    // default metadata
    const defaultMetadata = await getTranslatedMetadata(
      defaultMetadataKey,
      locale
    );

    // translated metadata
    let translatedMetadata: any = {};
    if (options.metadataKey) {
      translatedMetadata = await getTranslatedMetadata(
        options.metadataKey,
        locale
      );
    }

    // canonical url
    const path = options.canonicalUrl || '/';
    const canonicalUrl = getCanonicalUrl(path, locale);
    const index = !options.noIndex && indexableLocales(new URL(path, envConfigs.app_url).pathname).includes(locale);

    const title =
      passedMetadata.title || translatedMetadata.title || defaultMetadata.title;
    const description =
      passedMetadata.description ||
      translatedMetadata.description ||
      defaultMetadata.description;

    // image url
    let imageUrl = options.imageUrl || envConfigs.app_preview_image;
    if (imageUrl.startsWith('http')) {
      imageUrl = imageUrl;
    } else {
      imageUrl = `${envConfigs.app_url}${imageUrl}`;
    }

    // app name
    let appName = options.appName;
    if (!appName) {
      appName = envConfigs.app_name || '';
    }

    return {
      title:
        passedMetadata.title ||
        translatedMetadata.title ||
        defaultMetadata.title,
      description:
        passedMetadata.description ||
        translatedMetadata.description ||
        defaultMetadata.description,
      keywords:
        passedMetadata.keywords ||
        translatedMetadata.keywords ||
        defaultMetadata.keywords,
      alternates: {
        canonical: canonicalUrl,
        languages: index ? getLanguageAlternates(path) : undefined,
      },

      openGraph: {
        type: 'website',
        locale: locale,
        url: canonicalUrl,
        title,
        description,
        siteName: appName,
        images: [imageUrl.toString()],
      },

      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [imageUrl.toString()],
        site: envConfigs.app_url,
      },

      robots: {
        index,
        follow: options.follow ?? !options.noIndex,
      },
    };
  };
}

const defaultMetadataKey = 'common.metadata';

export function localizedSiteUrl(path: string, locale: string) {
  const prefix = locale === defaultLocale ? '' : `/${locale}`;
  const suffix = path === '/' ? '' : path.replace(/\/+$/, '');
  return new URL(`${prefix}${suffix}` || '/', envConfigs.app_url).href;
}

export function getLanguageAlternates(canonicalUrl: string): Record<string, string> {
  const path = new URL(canonicalUrl, envConfigs.app_url).pathname;
  const languages = Object.fromEntries(
    indexableLocales(path).map((locale) => [locale, localizedSiteUrl(path, locale)])
  );
  if (languages[defaultLocale]) languages['x-default'] = languages[defaultLocale];
  return languages;
}

async function getTranslatedMetadata(metadataKey: string, locale: string) {
  setRequestLocale(locale);
  const t = await getTranslations(metadataKey);

  return {
    title: t.has('title') ? t('title') : '',
    description: t.has('description') ? t('description') : '',
    keywords: t.has('keywords') ? t('keywords') : '',
  };
}

function getCanonicalUrl(path: string, locale: string) {
  if (!path.startsWith('http')) {
    return localizedSiteUrl(path.startsWith('/') ? path : `/${path}`, locale);
  }
  if (
    process.env.NODE_ENV === 'production' &&
    new URL(path).origin !== envConfigs.app_url
  ) {
    throw new Error(`Refusing canonical URL outside the site: "${path}".`);
  }
  return path;
}
