import { getTranslations, setRequestLocale } from 'next-intl/server';

import { PERMISSIONS, requireAllPermissions } from '@/core/rbac';
import { Header, Main, MainHeader } from '@/shared/blocks/dashboard';
import { FormCard } from '@/shared/blocks/form';
import {
  catalogFamilies,
  featuredTemplateIds,
  HOME_EDITORIAL_SETTING,
  HOME_HERO_SETTING,
  parseHeroTemplateIds,
  parseTemplateIds,
} from '@/shared/blocks/memereel/catalog';
import { getChatModels, parseModelList, getRelayModels, getTaskRelayModels, getFalReferenceModel, getFalWanReferenceModel, getFalKlingV4ReferenceModel, getFalHappyWanReferenceModel, getBaiduSeedanceModel } from '@/shared/lib/ai-models';
import { localizeAdminValue } from '@/shared/lib/admin-copy';
import { getConfigsFresh, saveConfigs } from '@/shared/models/config';
import { getUserInfo } from '@/shared/models/user';
import { resignReferenceUrl } from '@/shared/services/private-uploads';
import {
  getSettingGroups,
  getSettings,
  getSettingTabs,
} from '@/shared/services/settings';
import { Crumb } from '@/shared/types/blocks/common';
import { Form as FormType } from '@/shared/types/blocks/form';

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string; tab: string }>;
}) {
  const { locale, tab } = await params;
  setRequestLocale(locale);

  // Check if user has permission to read settings
  await requireAllPermissions({
    codes: [PERMISSIONS.SETTINGS_READ, PERMISSIONS.SETTINGS_WRITE],
    redirectUrl: '/admin/no-permission',
    locale,
  });

  // fresh read: the admin must see (and re-save) current values, never a
  // stale isolate cache snapshot
  const configs = await getConfigsFresh();

  // The upload widgets (video/audio/image) preview the stored value directly.
  // Values under /api/storage/reference/ carry HMAC signatures with a limited
  // lifetime, so by the time the admin revisits the page the stored signature
  // has expired and the preview 404s even though the object is still in R2.
  // Re-sign at render time — the widgets then always play; if the form is
  // saved the fresh signature is simply persisted (generation re-signs again
  // before submitting to the provider, so nothing else depends on it).
  for (const [name, value] of Object.entries(configs)) {
    if (typeof value === 'string' && value.includes('/api/storage/reference/')) {
      configs[name] = await resignReferenceUrl(value, 86400);
    }
  }

  const settingGroups = await getSettingGroups();
  const settings = await getSettings();

  // per-family model gating: the checkbox (可用模型) and select (默认模型)
  // options are the currently connected video models, mirroring the generator
  // dialog's list order (relay → task-relay → Kling Reference → Wan Reference
  // → Kling v4 → Happy Wan → Baidu Seedance)
  const falRefOption = getFalReferenceModel(configs);
  const falWanOption = getFalWanReferenceModel(configs);
  const falV4Option = getFalKlingV4ReferenceModel(configs);
  const falHappyWanOption = getFalHappyWanReferenceModel(configs);
  const baiduSeedanceOption = getBaiduSeedanceModel(configs);
  const videoModelOptions = [
    ...getRelayModels(configs, 'video'),
    ...getTaskRelayModels(configs, 'video'),
    ...(falRefOption ? [falRefOption] : []),
    ...(falWanOption ? [falWanOption] : []),
    ...(falV4Option ? [falV4Option] : []),
    ...(falHappyWanOption ? [falHappyWanOption] : []),
    ...(baiduSeedanceOption ? [baiduSeedanceOption] : []),
  ].map((m) => ({ title: m.label, value: m.value }));
  for (const setting of settings) {
    if (/^viral_family_(?:default_model|models)_/.test(setting.name)) {
      setting.options = videoModelOptions;
    }
  }

  const t = await getTranslations('admin.settings');
  if (tab === 'home_editorial') {
    const catalog = await getTranslations('memeCatalog');
    const selection = settings.find((setting) => setting.name === HOME_EDITORIAL_SETTING)!;
    selection.title = t('homeEditorial.templates');
    selection.options = Object.values(catalogFamilies).map((id) => ({
      title: catalog(`items.${id}.name`),
      value: id,
    }));
    configs[HOME_EDITORIAL_SETTING] = JSON.stringify(
      parseTemplateIds(configs[HOME_EDITORIAL_SETTING])
    );
  }
  if (tab === 'home_hero') {
    const catalog = await getTranslations('memeCatalog');
    const selection = settings.find((setting) => setting.name === HOME_HERO_SETTING)!;
    selection.title = t('homeHero.templates');
    // Every catalog template is automatically eligible — a newly added
    // series page appears here without any manual whitelist edits.
    selection.options = Object.values(catalogFamilies).map((id) => ({
      title: catalog(`items.${id}.name`),
      value: id,
    }));
    const saved = parseHeroTemplateIds(configs[HOME_HERO_SETTING]);
    configs[HOME_HERO_SETTING] = JSON.stringify(saved.length ? saved : featuredTemplateIds);
  }

  const crumbs: Crumb[] = [
    { title: t('edit.crumbs.admin'), url: '/admin' },
    { title: t('edit.crumbs.settings'), is_active: true },
  ];

  const [tabs, workspace] = await Promise.all([getSettingTabs(tab), getTranslations('admin.sidebar.workspace')]);

  const handleSubmit = async (data: FormData, passby: any) => {
    'use server';

    const user = await getUserInfo();

    if (!user) {
      throw new Error(localizeAdminValue('no auth', locale));
    }

    await requireAllPermissions({ codes: [PERMISSIONS.SETTINGS_WRITE], locale });
    const updates: Record<string, string> = {};
    const allowedNames = settings.filter((setting) => setting.tab === tab).map((setting) => setting.name);
    data.forEach((value, name) => {
      if (allowedNames.includes(name) && typeof value === 'string') updates[name] = value;
    });
    if (HOME_EDITORIAL_SETTING in updates) {
      updates[HOME_EDITORIAL_SETTING] = JSON.stringify(
        parseTemplateIds(updates[HOME_EDITORIAL_SETTING])
      );
    }
    if (HOME_HERO_SETTING in updates) {
      const selected = parseHeroTemplateIds(updates[HOME_HERO_SETTING]);
      if (!selected.length) {
        const copy = await getTranslations({ locale, namespace: 'admin.settings' });
        return { status: 'error', message: copy('homeHero.invalidSelection') };
      }
      updates[HOME_HERO_SETTING] = JSON.stringify(selected);
    }

    if ('chat_models' in updates) getChatModels(updates.chat_models);
    for (const media of ['image', 'video'] as const) {
      const key = `media_relay_${media}_models`;
      if (key in updates) parseModelList(updates[key], media);
    }
    const mediaRelayKeys = allowedNames.filter((name) => name.startsWith('media_relay_'));
    if (mediaRelayKeys.some((name) => name in updates)) {
      const merged = { ...await getConfigsFresh(), ...updates };
      const assertUrl = (url: string) => {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash) {
          throw new Error('接口地址必须是不带账号密码、不带查询参数的 HTTPS 地址');
        }
      };
      if (merged.media_relay_enabled === 'true') {
        if (!merged.media_relay_image_models?.trim() && !merged.media_relay_video_models?.trim()) {
          throw new Error('请至少配置一个图片或视频模型');
        }
        const labels: Record<string, string> = { image: '绘画', video: '视频' };
        for (const media of ['image', 'video'] as const) {
          if (!merged[`media_relay_${media}_models` as keyof typeof merged]?.trim()) continue;
          const baseUrl = merged[`media_relay_${media}_base_url` as keyof typeof merged]?.trim();
          const apiKey = merged[`media_relay_${media}_api_key` as keyof typeof merged]?.trim();
          if (baseUrl && apiKey) {
            assertUrl(baseUrl);
            continue;
          }
          throw new Error(`请完整填写${labels[media]}中转站的接口地址和密钥`);
        }
      } else {
        for (const media of ['image', 'video'] as const) {
          const baseUrl = merged[`media_relay_${media}_base_url` as keyof typeof merged]?.trim();
          const apiKey = merged[`media_relay_${media}_api_key` as keyof typeof merged]?.trim();
          if ((baseUrl || apiKey) && !(baseUrl && apiKey)) {
            const labels: Record<string, string> = { image: '绘画', video: '视频' };
            throw new Error(`${labels[media]}中转站的接口地址和密钥需同时填写`);
          }
        }
      }
    }
    await saveConfigs(updates);

    return {
      status: 'success',
      message: (await getTranslations({ locale, namespace: 'admin.settings' }))('edit.saved'),
    };
  };

  const forms: { id: string; form: FormType }[] = [];

  settingGroups.forEach((group) => {
    if (group.tab !== tab) {
      return;
    }

    const groupSettings = settings.filter((setting) => setting.group === group.name && setting.tab === tab);
    if (groupSettings.length === 0) return;

    const form: FormType = {
      title: group.title,
      description: group.description,
      fields: groupSettings
        .map((setting) => ({
          name: setting.name,
          title: setting.title,
          type: setting.type as any,
          placeholder: setting.placeholder,
          group: setting.group,
          options: setting.options,
          tip: setting.tip,
          value: setting.value,
          attributes: setting.attributes,
        })),
      passby: {
        provider: group.name,
        tab: group.tab,
      },
      data: configs,
      submit: {
        button: {
          title: t('edit.buttons.submit'),
        },
        handler: handleSubmit as any,
      },
    };
    forms.push({ id: group.name, form });
  });

  return (
    <>
      <Header crumbs={crumbs} />
      <Main>
        <MainHeader title={t('edit.title')} tabs={tabs} />
        <div className="meme-admin-settings">
          {forms.length > 1 && (
            <nav className="meme-admin-section-index" aria-label={workspace('sections')}>
              <p>{workspace('sections')}</p>
              {forms.map(({ id, form }) => <a key={id} href={`#${id}`}>{form.title}</a>)}
            </nav>
          )}
          <div className="meme-admin-settings-forms">
            {forms.map(({ id, form }) => (
              <section id={id} key={id} aria-label={form.title}>
                <FormCard
                  title={form.title}
                  description={form.description}
                  form={form}
                  collapsible
                />
              </section>
            ))}
          </div>
        </div>
      </Main>
    </>
  );
}
