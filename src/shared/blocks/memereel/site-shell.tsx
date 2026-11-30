import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';

import { getLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { Link } from '@/core/i18n/navigation';
import { LocaleDetector } from '@/shared/blocks/common/locale-detector';
import { LocaleSelector } from '@/shared/blocks/common/locale-selector';
import { TopBanner } from '@/shared/blocks/common/top-banner';
import { getAllConfigs } from '@/shared/models/config';
import { SignUser } from '@/shared/blocks/sign/sign-user';

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [t, locale, configs] = await Promise.all([getTranslations('site'), getLocale(), getAllConfigs()]);
  const banner = (locale === 'zh' ? configs.top_banner_text_zh || configs.top_banner_text_en : configs.top_banner_text_en || configs.top_banner_text_zh)?.trim();
  return (
    <div className="meme-site">
      <header className="meme-header">
        <div className="meme-wrap meme-header-inner">
          <Link className="meme-brand" href="/">
            <img src={envConfigs.app_logo} alt="" width={34} height={34} />
            MemeReel
          </Link>
          <nav aria-label={t('navigation')}>
            <Link href="/ai-video-generator">{t('video')}</Link>
            <Link href="/ai-image-generator">{t('image')}</Link>
            <Link href="/pricing">{t('pricing')}</Link>
            <Link href="/blog">{t('blog')}</Link>
          </nav>
          <div className="meme-account">
            <Suspense fallback={null}><LocaleSelector type="button" /></Suspense>
            <SignUser userNav={{ show_name: true, show_credits: true, show_sign_out: true, items: [
              { title: t('activity'), url: '/activity', icon: 'Activity' },
              { title: t('account'), url: '/settings/profile', icon: 'User' },
            ] }} />
          </div>
        </div>
      </header>
      <Suspense fallback={null}><LocaleDetector /></Suspense>
      {configs.top_banner_enabled !== 'false' && banner && <TopBanner id={'memereel-' + encodeURIComponent(banner)} text={banner} closable rememberDismiss />}
      {children}
      <footer className="meme-footer">
        <div className="meme-wrap meme-footer-inner">
          <Link className="meme-brand" href="/">
            <img src={envConfigs.app_logo} alt="" width={30} height={30} /> MemeReel
          </Link>
          <nav aria-label={t('resources')}>
            <Link href="/docs">{t('docs')}</Link>
            <Link href="/reference-studio">{t('reference')}</Link>
            <Link href="/privacy-policy">{t('privacy')}</Link>
            <Link href="/terms-of-service">{t('terms')}</Link>
          </nav>
          <small>© {new Date().getFullYear()} MemeReel · <a href="https://shipany.ai" rel="nofollow">ShipAny</a></small>
        </div>
      </footer>
    </div>
  );
}
