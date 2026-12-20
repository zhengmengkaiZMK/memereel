import 'server-only';

import { getTranslations } from 'next-intl/server';

// Series copy is long and only rendered on the server. Keep it out of the
// client message bundle and use the same strings for HTML and JSON-LD.
export async function getSeriesText(locale: string) {
  const dictionary: Record<string, string> | undefined =
    locale === 'en' || locale === 'zh'
      ? undefined
      : (await import(`./series/${locale}.json`)).default;

  function localize<T>(value: T): T {
    if (!dictionary) return value;
    if (typeof value === 'string') return (dictionary[value] ?? value) as T;
    if (Array.isArray(value)) return value.map(localize) as T;
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, localize(item)])
      ) as T;
    }
    return value;
  }

  const label = ([en, zh]: readonly string[]) =>
    locale === 'zh' ? zh : localize(en);

  return {
    localize,
    label,
    site: await getTranslations({ locale, namespace: 'site' }),
  };
}
