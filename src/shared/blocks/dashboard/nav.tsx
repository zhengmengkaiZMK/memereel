'use client';

import { ChevronRight } from 'lucide-react';

import { Link, usePathname } from '@/core/i18n/navigation';
import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/shared/components/ui/sidebar';
import type { NavItem, Nav as NavType } from '@/shared/types/blocks/common';

export function Nav({ nav, className }: { nav: NavType; className?: string }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  function isActive(item: NavItem) {
    const url = item.url;
    if (item.is_active || url === pathname) return true;
    if (url === '/admin/settings/general')
      return pathname.startsWith('/admin/settings/');
    return (
      !!url && url !== '/admin' && url !== '/' && pathname.startsWith(url + '/')
    );
  }

  function closeOnMobile() {
    if (isMobile) setOpenMobile(false);
  }

  return (
    <SidebarGroup className={className}>
      {nav.title && <SidebarGroupLabel>{nav.title}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {nav.items.map((item) => {
            const active = isActive(item);
            const content = (
              <>
                {typeof item.icon === 'string' ? (
                  <SmartIcon name={item.icon} aria-hidden="true" />
                ) : (
                  item.icon
                )}
                <span>{item.title}</span>
              </>
            );
            if (!item.children?.length) {
              return (
                <SidebarMenuItem key={item.url || item.title}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    isActive={active}
                  >
                    <Link
                      href={item.url || '/'}
                      target={item.target}
                      aria-current={active ? 'page' : undefined}
                      onClick={closeOnMobile}
                    >
                      {content}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            }

            const hasActiveChild = item.children.some(isActive);
            return (
              <Collapsible
                key={item.url || item.title}
                asChild
                defaultOpen={item.is_expand || hasActiveChild}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      tooltip={item.title}
                      isActive={active || hasActiveChild}
                    >
                      {content}
                      <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.children.map((entry) => (
                        <SidebarMenuSubItem key={entry.url || entry.title}>
                          <SidebarMenuSubButton
                            asChild
                            isActive={isActive(entry)}
                          >
                            <Link
                              href={entry.url || '/'}
                              target={entry.target}
                              onClick={closeOnMobile}
                            >
                              {entry.title}
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
