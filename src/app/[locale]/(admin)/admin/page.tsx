import { ArrowUpRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import { Header, Main, MainHeader } from '@/shared/blocks/dashboard';
import { getAdminNavigation } from '@/shared/blocks/dashboard/admin-navigation';

export default async function AdminPage({
  params,
}: Readonly<{ params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, sidebar] = await Promise.all([
    getTranslations('admin.sidebar.workspace'),
    getAdminNavigation(),
  ]);
  const groups = sidebar.main_navs.filter(({ title }) => title);

  return (
    <>
      <Header crumbs={[{ title: t('admin'), is_active: true }]} />
      <Main>
        <MainHeader
          title={t('overview')}
          description={t('description')}
          actions={[
            {
              title: t('site'),
              url: '/',
              icon: 'ExternalLink',
              variant: 'outline',
              target: '_blank',
            },
          ]}
        />
        {groups.length ? (
          <div className="meme-admin-overview">
            {groups.map(({ title, items }) => (
              <section
                className="meme-admin-module"
                key={title}
                aria-label={title}
              >
                <h2>{title}</h2>
                <ul>
                  {items.map(({ url, title: label, icon }) => (
                    <li key={url}>
                      <Link href={url || '/admin'}>
                        {typeof icon === 'string' ? (
                          <SmartIcon name={icon} aria-hidden="true" />
                        ) : (
                          icon
                        )}
                        <span>{label}</span>
                        <ArrowUpRight
                          className="meme-admin-module-arrow"
                          size={15}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <p className="meme-admin-module">{t('empty')}</p>
        )}
      </Main>
    </>
  );
}
