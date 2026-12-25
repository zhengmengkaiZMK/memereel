'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Link, usePathname } from '@/core/i18n/navigation';
import { HEADER_TOOLS } from '@/shared/blocks/tools/registry';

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
  const [toolsOpen, setToolsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isToolActive = HEADER_TOOLS.some(
    (tool) => pathname === tool.href || pathname.startsWith(tool.href + '/')
  );

  useEffect(() => {
    setOpen(false);
    setToolsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!toolsOpen) return;
    function handleOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setToolsOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setToolsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [toolsOpen]);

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
        {items.slice(0, 3).map(({ href, key }) => (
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

        <div
          ref={dropdownRef}
          className="meme-nav-dropdown"
          data-open={toolsOpen}
          onMouseEnter={() => {
            if (typeof window !== 'undefined' && window.innerWidth > 1190) {
              setToolsOpen(true);
            }
          }}
          onMouseLeave={() => {
            if (typeof window !== 'undefined' && window.innerWidth > 1190) {
              setToolsOpen(false);
            }
          }}
        >
          <button
            type="button"
            className="meme-nav-trigger"
            aria-expanded={toolsOpen}
            aria-haspopup="true"
            data-active={isToolActive || undefined}
            onClick={() => setToolsOpen((prev) => !prev)}
          >
            <span>{t('tools')}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          <div className="meme-nav-menu" role="menu" aria-label={t('tools')}>
            {HEADER_TOOLS.map((tool) => (
              <Link
                key={tool.id}
                href={tool.href}
                role="menuitem"
                className="meme-nav-menu-item"
                onClick={() => {
                  setToolsOpen(false);
                  setOpen(false);
                }}
                aria-current={
                  pathname === tool.href ||
                  pathname.startsWith(tool.href + '/')
                    ? 'page'
                    : undefined
                }
              >
                <span>{t(tool.labelKey)}</span>
                {tool.badgeKey && (
                  <small className="meme-nav-badge">{t(tool.badgeKey)}</small>
                )}
              </Link>
            ))}
          </div>
        </div>

        {items.slice(3).map(({ href, key }) => (
          <Link
            key={key}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={
              pathname === href || pathname.startsWith(href + '/')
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
