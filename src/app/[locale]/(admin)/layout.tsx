import type { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { requireAdminAccess } from '@/core/rbac/permission';
import { getAdminNavigation } from '@/shared/blocks/dashboard/admin-navigation';
import { DashboardLayout } from '@/shared/blocks/dashboard/layout';
import { getAllConfigs } from '@/shared/models/config';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
  params,
}: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminAccess({ redirectUrl: '/no-permission', locale });

  const [sidebar, configs, t] = await Promise.all([
    getAdminNavigation(),
    getAllConfigs(),
    getTranslations('admin.sidebar.workspace'),
  ]);
  const brand = sidebar.header?.brand;

  return (
    <DashboardLayout
      className="meme-admin"
      sidebar={{
        ...sidebar,
        header: {
          ...sidebar.header,
          brand: {
            ...brand,
            title: configs.app_name || brand?.title || 'MemeReel',
            description: t('admin'),
            url: '/admin',
          },
        },
      }}
    >
      {children}
    </DashboardLayout>
  );
}
