import { getTranslations, setRequestLocale } from 'next-intl/server';

import { PERMISSIONS, requirePermission } from '@/core/rbac';
import { Empty } from '@/shared/blocks/common';
import { Header, Main, MainHeader } from '@/shared/blocks/dashboard';
import { FormCard } from '@/shared/blocks/form';
import { localizeAdminValue, localizeRoleName } from '@/shared/lib/admin-copy';
import { getRoleById, updateRole, UpdateRole } from '@/shared/services/rbac';
import { Crumb } from '@/shared/types/blocks/common';
import { Form } from '@/shared/types/blocks/form';

export default async function RoleEditPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  // Check if user has permission to edit posts
  await requirePermission({
    code: PERMISSIONS.ROLES_WRITE,
    redirectUrl: '/admin/no-permission',
    locale,
  });

  const role = await getRoleById(id as string);
  if (!role) {
    return <Empty message={localizeAdminValue('Role not found', locale)} />;
  }

  const t = await getTranslations('admin.roles');

  const crumbs: Crumb[] = [
    { title: t('edit.crumbs.admin'), url: '/admin' },
    { title: t('edit.crumbs.roles'), url: '/admin/roles' },
    { title: t('edit.crumbs.edit'), is_active: true },
  ];

  const form: Form = {
    fields: [
      {
        name: 'name',
        type: 'text',
        title: t('fields.name'),
        validation: { required: true },
        attributes: { disabled: true },
      },
      {
        name: 'title',
        type: 'text',
        title: t('fields.title'),
        validation: { required: true },
      },
      {
        name: 'description',
        type: 'textarea',
        title: t('fields.description'),
        validation: { required: true },
      },
    ],
    passby: {
      role: role,
    },
    data: {
      ...role,
      name: localizeRoleName(role.name, locale),
      title: localizeAdminValue(role.title, locale),
      description: localizeAdminValue(role.description, locale),
    },
    submit: {
      button: {
        title: t('edit.buttons.submit'),
      },
      handler: async (data, passby) => {
        'use server';

        const { role } = passby;

        if (!role) {
          throw new Error(localizeAdminValue('no auth', locale));
        }

        const submittedTitle = ((data.get('title') as string) || '').trim();
        const submittedDescription = (data.get('description') as string) || '';
        const title =
          submittedTitle === localizeAdminValue(role.title, locale)
            ? role.title
            : submittedTitle;
        const description =
          submittedDescription === localizeAdminValue(role.description, locale)
            ? role.description
            : submittedDescription;

        const newRole: UpdateRole = {
          title,
          description,
        };

        const result = await updateRole(role.id as string, newRole);

        if (!result) {
          throw new Error(localizeAdminValue('update role failed', locale));
        }

        return {
          status: 'success',
          message: localizeAdminValue('role updated', locale),
          redirect_url: '/admin/roles',
        };
      },
    },
  };

  return (
    <>
      <Header crumbs={crumbs} />
      <Main>
        <MainHeader title={t('edit.title')} />
        <FormCard form={form} className="md:max-w-xl" />
      </Main>
    </>
  );
}
