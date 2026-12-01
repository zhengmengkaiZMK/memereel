import { cache } from 'react';
import { getTranslations } from 'next-intl/server';

import { PERMISSIONS } from '@/core/rbac/permission';
import { getSignUser } from '@/shared/models/user';
import { hasAllPermissions } from '@/shared/services/rbac';
import type { Sidebar } from '@/shared/types/blocks/dashboard';

const permissionsByRoute: Record<string, string[]> = {
  '/admin/ai-tasks': [PERMISSIONS.AITASKS_READ],
  '/admin/chats': [PERMISSIONS.AITASKS_READ],
  '/admin/posts': [PERMISSIONS.POSTS_READ],
  '/admin/categories': [PERMISSIONS.CATEGORIES_READ],
  '/admin/payments': [PERMISSIONS.PAYMENTS_READ],
  '/admin/subscriptions': [PERMISSIONS.SUBSCRIPTIONS_READ],
  '/admin/credits': [PERMISSIONS.CREDITS_READ],
  '/admin/users': [PERMISSIONS.USERS_READ],
  '/admin/roles': [PERMISSIONS.ROLES_READ],
  '/admin/permissions': [PERMISSIONS.PERMISSIONS_READ],
  '/admin/settings/general': [
    PERMISSIONS.SETTINGS_READ,
    PERMISSIONS.SETTINGS_WRITE,
  ],
  '/admin/apikeys': [PERMISSIONS.APIKEYS_READ],
};

export const getAdminNavigation = cache(async () => {
  const [t, user] = await Promise.all([
    getTranslations('admin'),
    getSignUser(),
  ]);
  const sidebar: Sidebar = t.raw('sidebar');
  if (!user || !sidebar.main_navs) return { ...sidebar, main_navs: [] };

  const groups = await Promise.all(
    sidebar.main_navs.map(async (group) => {
      const entries = await Promise.all(
        group.items.map(async (item) => {
          const required = permissionsByRoute[item.url ?? ''];
          return !required || (await hasAllPermissions(user.id, required))
            ? item
            : null;
        })
      );
      return { ...group, items: entries.filter((item) => item !== null) };
    })
  );

  return {
    ...sidebar,
    main_navs: groups.filter(({ items }) => items.length > 0),
  };
});
