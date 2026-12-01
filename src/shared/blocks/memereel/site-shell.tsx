import { Suspense } from 'react';
import { Zap } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { LocaleSelector } from '@/shared/blocks/common/locale-selector';
import { TopBanner } from '@/shared/blocks/common/top-banner';
import { SignUser } from '@/shared/blocks/sign/sign-user';
import { getAllConfigs } from '@/shared/models/config';

import { BrandMark } from './brand-mark';
import { SiteNavigation } from './site-navigation';

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [t, locale, configs] = await Promise.all([
    getTranslations('site'),
    getLocale(),
    getAllConfigs(),
  ]);
  const banner = (
    locale === 'zh'
      ? configs.top_banner_text_zh || configs.top_banner_text_en
      : configs.top_banner_text_en || configs.top_banner_text_zh
  )?.trim();
  return (
    <div className="meme-site">
      <header className="meme-header">
        <div className="meme-wrap meme-header-inner">
          <Link className="meme-brand" href="/">
            <BrandMark className="meme-brand-mark" />
            <span>
              Meme<span className="meme-brand-accent">Reel</span>
            </span>
          </Link>
          <SiteNavigation />
          <div className="meme-account">
            <Suspense fallback={null}>
              <LocaleSelector type="button" />
            </Suspense>
            <SignUser
              keepReturnLocation
              userNav={{
                show_name: true,
                show_credits: true,
                show_sign_out: true,
                items: [
                  { title: t('activity'), url: '/activity', icon: 'Activity' },
                  {
                    title: t('account'),
                    url: '/settings/profile',
                    icon: 'User',
                  },
                ],
              }}
            />
            <Link className="meme-button meme-header-create" href="/#create">
              <Zap size={15} aria-hidden="true" />
              {t('home.cta')}
            </Link>
          </div>
        </div>
      </header>
      {configs.top_banner_enabled !== 'false' && banner && (
        <TopBanner
          id={'memereel-' + encodeURIComponent(banner)}
          text={banner}
          closable
          rememberDismiss
        />
      )}
      {children}
      <footer className="meme-footer">
        <div className="meme-wrap meme-footer-inner">
          <Link className="meme-brand" href="/">
            <BrandMark className="meme-brand-mark" />
            <span>
              Meme<span className="meme-brand-accent">Reel</span>
            </span>
          </Link>
          <nav aria-label={t('resources')}>
            <Link href="/docs">{t('docs')}</Link>
            <Link href="/reference-studio">{t('reference')}</Link>
            <Link href="/privacy-policy">{t('privacy')}</Link>
            <Link href="/terms-of-service">{t('terms')}</Link>
          </nav>
          <small>© {new Date().getFullYear()} MemeReel</small>
        </div>
      </footer>
    </div>
  );
}
