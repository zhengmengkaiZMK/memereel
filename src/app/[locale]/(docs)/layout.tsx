import type { ReactNode } from 'react';
import type { Translations } from 'fumadocs-ui/i18n';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { RootProvider } from 'fumadocs-ui/provider';

import { localeNames } from '@/config/locale';
import { source } from '@/core/docs/source';

import { baseOptions } from './layout.config';

import '@/config/style/docs.css';

const zh: Partial<Translations> = {
  search: '搜索内容',
};
// available languages that will be displayed on UI
// make sure `locale` is consistent with your i18n config
const locales = Object.entries(localeNames).map(([locale, name]) => ({ locale, name }));
const translations: Record<string, Partial<Translations>> = {
  zh,
  ja: { search: '検索' },
  ko: { search: '검색' },
  it: { search: 'Cerca' },
  fr: { search: 'Rechercher' },
  pt: { search: 'Pesquisar' },
  ar: { search: 'بحث' },
  id: { search: 'Cari' },
};

export default async function DocsRootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale?: string }>;
}) {
  const { locale } = await params;
  const lang = locale || 'en';

  return (
    <RootProvider
      i18n={{
        locale: lang,
        locales,
        translations: translations[lang],
      }}
      search={{
        options: {
          api: '/api/docs/search',
        },
      }}
    >
      <DocsLayout
        {...baseOptions(lang)}
        tree={source.pageTree[lang]}
        nav={{ ...baseOptions(lang).nav, mode: 'top' }}
        sidebar={{
          tabs: [],
        }}
        tabMode="sidebar"
      >
        {children}
      </DocsLayout>
    </RootProvider>
  );
}
