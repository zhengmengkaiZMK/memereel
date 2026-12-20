import { useTranslations } from 'next-intl';

export default function NoPermissionPage() {
  const t = useTranslations('site');
  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <h1 className="text-2xl font-normal">{t('accessDenied')}</h1>
    </div>
  );
}
