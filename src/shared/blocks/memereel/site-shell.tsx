import { Suspense } from 'react';
import { Zap } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { LocaleSelector } from '@/shared/blocks/common/locale-selector';
import { TopBanner } from '@/shared/blocks/common/top-banner';
import { SignUser } from '@/shared/blocks/sign/sign-user';
import { getAllConfigs } from '@/shared/models/config';

import { BrandMark } from './brand-mark';
import { homeCreatePath } from './catalog';
import { HomeCreateButton } from './home-create-button';
import { SiteNavigation } from './site-navigation';

const supportEmail = 'support@memereel.io';

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [t, locale, configs] = await Promise.all([
    getTranslations('site'),
    getLocale(),
    getAllConfigs(),
  ]);
  const banner = (
    configs[`top_banner_text_${locale}`] ||
    (locale === 'zh' && configs.top_banner_text_en) ||
    (locale === 'en' && configs.top_banner_text_zh) || ''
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
            <HomeCreateButton header href={homeCreatePath}>
              <Zap size={15} aria-hidden="true" />
              {t('home.cta')}
            </HomeCreateButton>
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
          <nav aria-labelledby="footer-tools">
            <h2 id="footer-tools">{t('footer.tools')}</h2>
            <ul>
              <li><Link href="/tools/gilla-pfp-maker">{t('gillaPfpMaker')}</Link></li>
              <li><Link href="/ai-image-generator">{t('imageGenerator')}</Link></li>
              <li><Link href="/ai-video-generator">{t('videoGenerator')}</Link></li>
              <li><Link href="/ai-influencer">{t('influencer')}</Link></li>
              <li><Link href="/reference-studio">{t('reference')}</Link></li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-resources">
            <h2 id="footer-resources">{t('resources')}</h2>
            <ul>
              <li><Link href="/templates?sort=latest">{t('footer.latestTemplates')}</Link></li>
              <li><Link href="/pricing">{t('pricing')}</Link></li>
              <li><Link href="/blog">{t('blog')}</Link></li>
              <li><Link href="/docs">{t('docs')}</Link></li>
            </ul>
          </nav>
          <section aria-labelledby="footer-support" className="meme-footer-support">
            <h2 id="footer-support">{t('footer.support')}</h2>
            <p>{t('footer.help')}</p>
            <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
          </section>
          <div className="meme-footer-bottom">
            <div className="meme-footer-bottom-meta">
              <small>© {new Date().getFullYear()} MemeReel</small>
              <a
                href="https://findly.tools/memereel?utm_source=memereel"
                target="_blank"
                rel="noopener noreferrer"
                className="meme-footer-badge"
                aria-label="Featured on Findly.tools"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/badges/findly-tools-badge-dark.svg"
                  alt="Featured on Findly.tools"
                  width={89}
                  height={28}
                  loading="lazy"
                />
              </a>
              <a
                href="https://twelve.tools"
                target="_blank"
                rel="noopener noreferrer"
                className="meme-footer-badge"
                aria-label="Featured on Twelve Tools"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/badges/twelve-tools-badge-dark.svg"
                  alt="Featured on Twelve Tools"
                  width={104}
                  height={28}
                  loading="lazy"
                />
              </a>
              <a
                href="https://peerpush.com/p/memereel-fnde"
                target="_blank"
                rel="noopener"
                className="meme-footer-badge"
                aria-label="MemeReel on PeerPush"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/badges/peerpush-badge.png"
                  alt="MemeReel on PeerPush"
                  width={99}
                  height={28}
                  loading="lazy"
                />
              </a>
              <a
                href="https://hunt0.com/products/ai-meme-video-generator-turn-photos-into-meme-videos-memereel"
                target="_blank"
                rel="noopener nofollow"
                className="meme-footer-badge"
                aria-label="Find us on HUNT0"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/badges/hunt0-find-us-on-dark.svg"
                  alt="Find us on HUNT0"
                  width={90}
                  height={28}
                  loading="lazy"
                />
              </a>
              <a
                href="https://firstlook.tools"
                target="_blank"
                rel="noopener noreferrer"
                className="meme-footer-badge"
                aria-label="Featured on First Look"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/badges/firstlook-featured-dark.svg"
                  alt="Featured on First Look"
                  width={102}
                  height={28}
                  loading="lazy"
                />
              </a>
              <a
                href="https://www.justsimple.tools"
                target="_blank"
                rel="noopener noreferrer"
                className="meme-footer-badge"
                aria-label="Listed on JustSimple Tools"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/badges/justsimple-tools-badge.svg"
                  alt="Listed on JustSimple Tools"
                  width={106}
                  height={28}
                  loading="lazy"
                />
              </a>
              <a
                href="https://www.pavelaunch.com/p/d6e70fe1-1dee-41af-93d3-ef9063213c96"
                target="_blank"
                rel="noopener noreferrer"
                className="meme-footer-badge"
                aria-label="Featured on PaveLaunch"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/badges/pavelaunch-featured.png"
                  alt="Featured on PaveLaunch"
                  width={104}
                  height={28}
                  loading="lazy"
                />
              </a>
              <a
                href="https://submitaitools.org/memereel.io/"
                target="_blank"
                rel="noopener noreferrer"
                className="meme-footer-badge"
                aria-label="Listed on SubmitAITools"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/media/badges/submitaitools-badge.png"
                  alt="memereel.io"
                  width={84}
                  height={28}
                  loading="lazy"
                />
              </a>
              <a
                href="https://okeiai.com/"
                title="Okei AI Tools Directory"
                target="_blank"
                rel="noopener noreferrer"
                className="meme-footer-partner"
              >
                Okei AI Tools
              </a>
            </div>
            <nav aria-label={t('footer.legal')}>
              <Link href="/privacy-policy">{t('privacy')}</Link>
              <Link href="/terms-of-service">{t('terms')}</Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
