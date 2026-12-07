'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Link, usePathname } from '@/core/i18n/navigation';

const items = [
  { href: '/trends', key: 'trends' },
  { href: '/templates', key: 'templates' },
  { href: '/pricing', key: 'pricing' },
  { href: '/blog', key: 'blog' },
  // Hidden for now: the influencer / image / video generator tools are not
  // polished enough yet. Footer still links to them.
  // { href: '/ai-influencer', key: 'influencer' },
  // { href: '/ai-image-generator', key: 'imageGenerator' },
  // { href: '/ai-video-generator', key: 'videoGenerator' },
  { href: '/activity/ai-tasks', key: 'activity' },
] as const;

export function SiteNavigation() {
  const t = useTranslations('site');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="meme-menu-toggle"
        type="button"
        aria-controls="meme-primary-nav"
        aria-expanded={open}
        aria-label={t('menu')}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav
        id="meme-primary-nav"
        className="meme-nav"
        aria-label={t('navigation')}
        data-open={open}
      >
        {items.map(({ href, key }) => (
          <Link
            key={key}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={
              pathname === href ||
              pathname.startsWith(href + '/') ||
              (key === 'pricing' && pathname === '/subscribe')
                ? 'page'
                : undefined
            }
          >
            {t(key)}
          </Link>
        ))}
      </nav>
    </>
  );
}
