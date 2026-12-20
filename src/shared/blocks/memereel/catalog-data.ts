import { cache } from 'react';
import { getTranslations } from 'next-intl/server';

import { envConfigs } from '@/config';
import { getAllConfigs } from '@/shared/models/config';

import { getMemeCatalog } from './catalog';

export const loadCatalog = cache(async (locale: string) => {
  const [t, studio, configs] = await Promise.all([
    getTranslations({ locale, namespace: 'memeCatalog' }),
    getTranslations({ locale, namespace: 'studio' }),
    getAllConfigs(),
  ]);

  return getMemeCatalog({
    t,
    studio,
    configs,
    appUrl: envConfigs.app_url,
  });
});
