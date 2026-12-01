'use client';

import { Suspense } from 'react';

import { Link } from '@/core/i18n/navigation';
import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import { Separator } from '@/shared/components/ui/separator';
import { useSidebar } from '@/shared/components/ui/sidebar';
import { NavItem } from '@/shared/types/blocks/common';
import { SidebarFooter as SidebarFooterType } from '@/shared/types/blocks/dashboard';

import { LocaleSelector, ThemeToggler } from '../common';

export function SidebarFooter({ footer }: { footer: SidebarFooterType }) {
  const { open } = useSidebar();

  return (
    <>
      {open ? (
        <div data-slot="dashboard-sidebar-links" className="mx-auto flex w-full items-center justify-start gap-x-4 border-t px-4 py-3">
          {footer.nav?.items?.map((item: NavItem, idx: number) => (
            <div className="hover:text-primary cursor-pointer" key={idx}>
              <Link href={item.url || ''} target={item.target || '_self'} className="flex items-center gap-2">
                {item.icon && (
                  <SmartIcon
                    name={item.icon as string}
                    className="text-md"
                    size={20}
                  />
                )}
                {item.title}
              </Link>
            </div>
          ))}

          {(footer.show_theme || footer.show_locale) && <div className="flex-1" />}

          {(footer.show_theme || footer.show_locale) && (
            <Separator orientation="vertical" className="h-4" />
          )}
          {footer.show_theme && <ThemeToggler />}
          {/* Suspense: LocaleSelector reads useSearchParams (prerender CSR bailout). */}
          {footer.show_locale && (
            <Suspense fallback={null}>
              <LocaleSelector />
            </Suspense>
          )}
        </div>
      ) : null}
    </>
  );
}
