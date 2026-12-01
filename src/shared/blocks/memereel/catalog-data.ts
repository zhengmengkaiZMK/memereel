import { cache } from 'react';
import { getTranslations } from 'next-intl/server';

import { envConfigs } from '@/config';
import { getAllConfigs } from '@/shared/models/config';

import { getMemeCatalog } from './catalog';

export const loadCatalog = cache(async (locale: string) => {
  const [en, zh, configs] = await Promise.all([
    getTranslations({ locale: 'en', namespace: 'memeCatalog' }),
    getTranslations({ locale: 'zh', namespace: 'memeCatalog' }),
    getAllConfigs(),
  ]);

  return getMemeCatalog({
    en,
    zh,
    configs,
    appUrl: envConfigs.app_url,
    locale,
  });
});
