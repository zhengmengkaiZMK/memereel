import { setRequestLocale } from 'next-intl/server';

import { adminText } from '@/shared/lib/admin-copy';

export default async function NoPermissionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <h1 className="text-2xl font-normal">
        {adminText(locale, 'Access denied', '没有访问权限')}
      </h1>
    </div>
  );
}
