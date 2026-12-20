import { localeNames, locales } from '@/config/locale';
import { getLocale, getTranslations } from 'next-intl/server';

import {
  catalogFamilies,
  HOME_EDITORIAL_SETTING,
  HOME_HERO_SETTING,
} from '@/shared/blocks/memereel/catalog';
import { CREDIT_PACK_PRODUCT_IDS, planSettingName } from '@/shared/lib/pricing-plans';
import { Tab } from '@/shared/types/blocks/common';

export interface Setting {
  name: string;
  title: string;
  type: string;
  placeholder?: string;
  options?: {
    title: string;
    value: string;
  }[];
  tip?: string;
  value?: string | string[] | boolean | number;
  group?: string;
  tab?: string;
  attributes?: Record<string, any>;
}

export interface SettingGroup {
  name: string;
  title: string;
  description?: string;
  tab: string;
}

// ---------------------------------------------------------------------------
// Multi-video template families
//
// A family listed here gets N reference-video slots in the admin (业务素材
// group), each slot with its own prompt, duration, photo count and label:
//   viral_family_video_N_<family>          upload_video  (N = 1..count)
//   viral_family_video_label_N_<family>    text
//   viral_family_video_prompt_N_<family>   textarea
//   viral_family_video_duration_N_<family> select (seconds)
//   viral_family_video_slots_N_<family>    select (photo count 1-3)
//
// Presence-driven on the front end: as soon as slot 1 has a video the family
// renders the multi-sample picker (left rail + preview) and generation uses
// the selected slot's video/prompt/duration/slots. Empty map here = legacy
// single-video families are untouched.
// ---------------------------------------------------------------------------
const MULTI_VIDEO_FAMILIES: Record<string, number> = {
  sasha_la_catrina: 7,
  gangstas_paradise: 5,
  santa_nice_list: 5,
};
// The prefix is the frontend template keyword (sasha-la-catrina). Localized
// names are applied later, and the keyword stays in the title.
const MULTI_VIDEO_FAMILY_LABELS: Record<string, string> = {
  sasha_la_catrina: 'sasha-la-catrina',
  gangstas_paradise: 'gangstas-paradise',
  santa_nice_list: 'santa-nice-list',
};

const MULTI_VIDEO_DURATION_OPTIONS = ['5', '8', '10', '12', '15', '20', '30'];

function multiVideoSettings(): Setting[] {
  return Object.entries(MULTI_VIDEO_FAMILIES).flatMap(([family, count]) => {
    const label = MULTI_VIDEO_FAMILY_LABELS[family] || family;
    return Array.from({ length: count }, (_, i) => i + 1).flatMap((n): Setting[] => [
      {
        name: `viral_family_video_${n}_${family}`,
        title: `${label} · 多视频模板 ${n} · 参考视频`,
        type: 'upload_video',
        group: 'multi_video_ai',
        tab: 'multi_video_ai',
        tip: `第 ${n} 个模板视频。上传后前端「选择一个样本」立即出现该样本；留空则不显示。${count} 个槽位按需填写，不必填满。`,
      },
      {
        name: `viral_family_video_label_${n}_${family}`,
        title: `${label} · 多视频模板 ${n} · 关键词`,
        type: 'text',
        group: 'multi_video_ai',
        tab: 'multi_video_ai',
        placeholder: `样本 ${n}`,
        tip: '这个样本在系列页上对应的关键词。留空时卡片显示「样本 N」。',
      },
      {
        name: `viral_family_video_prompt_${n}_${family}`,
        title: `${label} · 多视频模板 ${n} · 提示词`,
        type: 'textarea',
        attributes: { rows: 4 },
        group: 'multi_video_ai',
        tab: 'multi_video_ai',
        tip: '该视频专属提示词，选中该样本时生成用这份提示词；留空则回退到系列主提示词。',
      },
      {
        name: `viral_family_video_duration_${n}_${family}`,
        title: `${label} · 多视频模板 ${n} · 时长（秒）`,
        type: 'select',
        options: MULTI_VIDEO_DURATION_OPTIONS.map((v) => ({ title: `${v} 秒`, value: v })),
        group: 'multi_video_ai',
        tab: 'multi_video_ai',
        tip: '选中该样本后，前端时长档锁定为这里配置的秒数。',
      },
      {
        name: `viral_family_video_slots_${n}_${family}`,
        title: `${label} · 多视频模板 ${n} · 照片数`,
        type: 'select',
        options: ['1', '2', '3'].map((v) => ({ title: `${v} 张`, value: v })),
        group: 'multi_video_ai',
        tab: 'multi_video_ai',
        tip: '选中该样本后，用户需要上传的照片张数（1-3 张）。',
      },
    ]);
  });
}

function referenceSettings(): Setting[] {
  const fields = [
    ['prompt', 'Default prompt / 默认提示词', 'textarea'],
    ['reference_video', 'Reference video / 参考视频', 'upload_video'],
    ['reference_audio', 'Reference audio / 参考音频', 'upload_audio'],
    ['models', 'Available models / 可用模型', 'checkbox'],
    ['default_model', 'Default model / 默认模型', 'select'],
  ] as const;
  const labels = { ...catalogFamilies, ...MULTI_VIDEO_FAMILY_LABELS };
  return Object.keys(labels).flatMap((family) =>
    fields.map(([field, label, type]) => ({
      name: 'viral_family_' + field + '_' + family,
      title: labels[family] + ' · ' + label,
      type,
      group: 'viral_templates',
      tab: 'ai',
    }))
  );
}

const MULTI_VIDEO_SETTING_NAMES = multiVideoSettings().map((s) => s.name);

const CJK = /[\u4e00-\u9fff]/;

const chineseLabels: Record<string, string> = {
  'custom your app info': '配置应用信息',
  'custom user role settings': '配置新用户的初始角色',
  'custom credit settings': '配置新用户的初始积分',
  'custom the announcement banner shown at the top of the site': '配置网站顶部公告',
  'custom your email auth settings': '配置邮箱登录',
  'custom your google auth settings': '配置 Google 登录',
  'custom your github auth settings': '配置 GitHub 登录',
  'custom your basic payment settings': '配置基础支付',
  'custom your paypal settings': '配置 PayPal',
  'custom your resend settings': '配置 Resend 发信',
  'custom your cloudflare r2 settings': '配置 Cloudflare R2',
  'custom your adsense settings': '配置 AdSense',
  'custom your <a href="https://stripe.com" class="text-primary" target="_blank">Stripe</a> settings':
    '配置 <a href="https://stripe.com" class="text-primary" target="_blank">Stripe</a>',
  'custom your <a href="https://www.creem.io" class="text-primary" target="_blank">Creem</a> settings':
    '配置 <a href="https://www.creem.io" class="text-primary" target="_blank">Creem</a>',
  'custom your <a href="https://analytics.google.com/" class="text-primary" target="_blank">Google Analytics</a> settings':
    '配置 <a href="https://analytics.google.com/" class="text-primary" target="_blank">Google Analytics</a>',
  'custom your <a href="https://clarity.microsoft.com/" class="text-primary" target="_blank">Clarity</a> settings':
    '配置 <a href="https://clarity.microsoft.com/" class="text-primary" target="_blank">Clarity</a>',
  'custom your <a href="https://plausible.io/" class="text-primary" target="_blank">Plausible</a> settings':
    '配置 <a href="https://plausible.io/" class="text-primary" target="_blank">Plausible</a>',
  'custom your <a href="https://openpanel.dev/" class="text-primary" target="_blank">OpenPanel</a> settings':
    '配置 <a href="https://openpanel.dev/" class="text-primary" target="_blank">OpenPanel</a>',
  'custom your <a href="https://vercel.com/docs/analytics/" class="text-primary" target="_blank">Vercel Analytics</a> settings':
    '配置 <a href="https://vercel.com/docs/analytics/" class="text-primary" target="_blank">Vercel Analytics</a>',
  'Custom <a href="https://openrouter.ai" class="text-primary" target="_blank">OpenRouter</a> settings':
    '配置 <a href="https://openrouter.ai" class="text-primary" target="_blank">OpenRouter</a>',
  'Custom <a href="https://replicate.com" class="text-primary" target="_blank">Replicate</a> settings':
    '配置 <a href="https://replicate.com" class="text-primary" target="_blank">Replicate</a>',
  'Custom <a href="https://fal.ai" class="text-primary" target="_blank">Fal</a> settings':
    '配置 <a href="https://fal.ai" class="text-primary" target="_blank">Fal</a>',
  'custom your <a href="https://affonso.io?atp=shipany" class="text-primary" target="_blank">Affonso</a> settings':
    '配置 <a href="https://affonso.io?atp=shipany" class="text-primary" target="_blank">Affonso</a>',
  'custom your <a href="https://www.promotekit.com?via=shipany" class="text-primary" target="_blank">PromoteKit</a> settings':
    '配置 <a href="https://www.promotekit.com?via=shipany" class="text-primary" target="_blank">PromoteKit</a>',
  'custom your <a href="https://crisp.chat" class="text-primary" target="_blank">Crisp</a> settings':
    '配置 <a href="https://crisp.chat" class="text-primary" target="_blank">Crisp</a>',
  'custom your <a href="https://www.tawk.to" class="text-primary" target="_blank">Tawk</a> settings':
    '配置 <a href="https://www.tawk.to" class="text-primary" target="_blank">Tawk</a>',
  'Custom image/video relay settings. API keys remain server-side; models are configured one per line.':
    '配置绘画和视频中转站。密钥只保存在服务器，模型按每行一个填写。',
  'Unified async task relay (12ai.org) connection. Supports mixed reference input: template video as motion reference plus up to 9 reference photos. API keys remain server-side.':
    '配置 12ai.org 统一异步任务中转。支持把模板视频作为动作参考，并最多附上 9 张参考照片。密钥只保存在服务器。',
  'Configure the default prompts, reference media, and model options for each reference-video workflow.':
    '为每个参考视频流程配置默认提示词、参考素材和可选模型。',
  'App Name': '应用名称',
  'App Description': '应用简介',
  'App Logo': '应用标志',
  'App Preview Image': '应用预览图',
  ShipAny: 'MemeReel',
  'ShipAny is a NextJS boilerplate for building AI SaaS startups. ': '用一句话介绍这个应用。',
  'Initial Role Enabled': '启用初始角色',
  'whether assign initial role for new user': '是否为新用户分配初始角色',
  'Initial Role': '初始角色',
  Viewer: '查看者',
  Editor: '编辑',
  Admin: '管理员',
  'Super Admin': '超级管理员',
  'the initial role for new user': '新用户获得的初始角色',
  'Initial Credits Enabled': '启用初始积分',
  'whether grant initial credits for new user': '是否向新用户发放初始积分',
  'Initial Credits Amount': '初始积分数量',
  'initial credits amount for new user': '发给新用户的积分数量',
  'Initial Credits Valid Days': '初始积分有效天数',
  'initial credits will expire after this days': '初始积分在这么多天后过期',
  'Initial Credits Description': '初始积分说明',
  'initial credits for free trial': '新用户试用积分',
  'description for initial credits': '初始积分的说明文字',
  'Top Banner Enabled': '启用顶部公告',
  'whether show the announcement banner at the top of the site': '是否在网站顶部显示公告',
  'Banner Text (English)': '公告文案（英文）',
  'Announcement text shown in English. HTML is supported.': '英文环境下显示的公告，支持 HTML。',
  'leave empty to use the default text from the language file. HTML (e.g. links) is supported.':
    '留空则使用语言文件中的默认文案。支持 HTML，例如链接。',
  'Banner Text (Chinese)': '公告文案（中文）',
  Enabled: '启用',
  'Email Verification Required': '需要验证邮箱',
  'Require users to verify their email before they can sign in. Requires a configured email provider (e.g. Resend).':
    '用户必须先验证邮箱才能登录。需要先配置发信服务，例如 Resend。',
  'Auth Enabled': '启用登录',
  'OneTap Enabled': '启用一键登录',
  'Google Client ID': 'Google 客户端 ID',
  'Google Client Secret': 'Google 客户端密钥',
  'Github Client ID': 'GitHub 客户端 ID',
  'Github Client Secret': 'GitHub 客户端密钥',
  'Select Payment Method Enabled': '允许选择支付方式',
  'whether allow users to select payment method, if disabled, the default payment provider will be used':
    '是否允许用户自己选择支付方式。关闭后使用默认支付服务。',
  'Default Payment Provider': '默认支付服务',
  'Choose the default payment provider to use': '选择默认使用的支付服务',
  'Stripe Enabled': '启用 Stripe',
  'Stripe Publishable Key': 'Stripe 可发布密钥',
  'Stripe Secret Key': 'Stripe 密钥',
  'Stripe Signing Secret': 'Stripe 签名密钥',
  'Stripe Signing Secret is used to verify the webhook notification from Stripe':
    '用于校验 Stripe 发来的 webhook 通知',
  'Stripe Payment Methods': 'Stripe 支付方式',
  'If not set, only card payment method will be enabled.': '不设置时只启用银行卡支付。',
  Card: '银行卡',
  'Wechat Pay': '微信支付',
  Alipay: '支付宝',
  'Stripe Promotion Codes': 'Stripe 优惠码',
  'Map the product_id in pricing table to <a href="https://dashboard.stripe.com/coupons" class="text-primary" target="_blank">promotion_code</a> created in Stripe. Must be a valid JSON object.':
    '把定价表中的 product_id 对应到 Stripe 中创建的 <a href="https://dashboard.stripe.com/coupons" class="text-primary" target="_blank">优惠码</a>。必须是合法的 JSON 对象。',
  'Stripe Allow Promotion Codes': '允许用户输入优惠码',
  'Whether allow users to input custom promotion code, only works when no pre-set promotion code is provided':
    '是否允许用户自行输入优惠码。只有在没有预填优惠码时才会生效。',
  'Creem Enabled': '启用 Creem',
  'Creem Environment': 'Creem 环境',
  Sandbox: '沙盒',
  Production: '生产环境',
  'Creem API Key': 'Creem API 密钥',
  'Creem Signing Secret': 'Creem 签名密钥',
  'Creem Signing Secret is used to verify the webhook notification from Creem':
    '用于校验 Creem 发来的 webhook 通知',
  'Creem Product IDs Mapping': 'Creem 产品 ID 对应',
  'Map the product_id in pricing table to <a href="https://www.creem.io/dashboard/products" class="text-primary" target="_blank">payment_product_id</a> created in Creem. Must be a valid JSON object.':
    '把定价表中的 product_id 对应到 Creem 中创建的 <a href="https://www.creem.io/dashboard/products" class="text-primary" target="_blank">支付产品 ID</a>。必须是合法的 JSON 对象。',
  'Paypal Enabled': '启用 PayPal',
  'Paypal Environment': 'PayPal 环境',
  'Paypal Client ID': 'PayPal 客户端 ID',
  'Paypal Client Secret': 'PayPal 客户端密钥',
  'Paypal Webhook ID': 'PayPal Webhook ID',
  'PayPal Webhook ID is used to verify the webhook notification from PayPal. You can find it in PayPal Developer Dashboard > Webhooks.':
    '用于校验 PayPal 发来的 webhook 通知。可在 PayPal 开发者后台的 Webhooks 中找到。',
  'Google Analytics ID': 'Google Analytics ID',
  'Clarity ID': 'Clarity ID',
  'Plausible Script Src': 'Plausible 脚本地址',
  'OpenPanel Client ID': 'OpenPanel 客户端 ID',
  'Resend API Key': 'Resend API 密钥',
  'Resend Sender Email': 'Resend 发信邮箱',
  'Cloudflare Access Key': 'Cloudflare 访问密钥',
  'Cloudflare Secret Key': 'Cloudflare 私密密钥',
  'Bucket Name': '存储桶名称',
  'Upload Path': '上传路径',
  'The path to upload files to, leave empty to use the default upload path. Example: uploads/foo/bar':
    '文件上传到的路径。留空则使用默认路径。例如 uploads/foo/bar',
  Endpoint: '接口地址',
  'Leave empty to use the default R2 endpoint': '留空则使用默认的 R2 接口地址',
  Domain: '访问域名',
  'OpenRouter API Key': 'OpenRouter API 密钥',
  'OpenRouter Base URL': 'OpenRouter 接口地址',
  'Set any OpenAI compatible API URL, leave empty to use the default OpenRouter API URL':
    '可填写任何兼容 OpenAI 的接口地址。留空则使用 OpenRouter 默认地址。',
  '每行：模型ID | 显示名称。名称可省略；留空保留模板默认模型。One model per line: model ID | display name.':
    '每行一个：模型 ID | 显示名称。名称可以省略。留空则保留模板的默认模型。',
  'Replicate API Token': 'Replicate API 令牌',
  'Replicate Custom Storage': 'Replicate 使用自有存储',
  'Use custom storage to save files generated by Replicate': '把 Replicate 生成的文件保存到自有存储',
  'Fal API Key': 'Fal API 密钥',
  'Fal API Key is used to access the Fal API': '用于访问 Fal 接口',
  'Fal Custom Storage': 'Fal 使用自有存储',
  'Use custom storage to save files generated by Fal': '把 Fal 生成的文件保存到自有存储',
  'Fal 模型 Endpoint': 'Fal 模型接口',
  'Adsense Code': 'AdSense 代码',
  'Affonso Enabled': '启用 Affonso',
  'Affonso ID': 'Affonso ID',
  'Affonso Program ID': 'Affonso 计划 ID',
  'Affonso Cookie Duration': 'Affonso Cookie 天数',
  'Affonso Cookie Duration in days, default is 30 days': 'Affonso Cookie 的有效天数，默认 30 天',
  'PromoteKit Enabled': '启用 PromoteKit',
  'PromoteKit ID': 'PromoteKit ID',
  'PromoteKit Program ID': 'PromoteKit 计划 ID',
  'Crisp Enabled': '启用 Crisp',
  'Crisp Website ID': 'Crisp 网站 ID',
  'Tawk Enabled': '启用 Tawk',
  'Tawk Property ID': 'Tawk 属性 ID',
  'Tawk Property ID is associated with your Tawk account': '与 Tawk 账户关联的属性 ID',
  'Tawk Widget ID': 'Tawk 组件 ID',
  'Featured templates': '精选视频模板',
  'Homepage video carousel': '首页轮播视频',
  '百度云 Baidu Cloud': '百度云',
};

function parenthesesBalanced(text: string) {
  const opens = text.match(/[（(]/g)?.length ?? 0;
  const closes = text.match(/[）)]/g)?.length ?? 0;
  return opens === closes;
}

function localizeAdminText(text: string, locale: string) {
  if (locale !== 'zh') return text;
  const marker = ' / ';
  const splitAt = text.indexOf(marker);
  let localized = text;
  if (splitAt !== -1) {
    const left = text.slice(0, splitAt).trim();
    const right = text.slice(splitAt + marker.length).trim();
    if (parenthesesBalanced(left) && parenthesesBalanced(right)) {
      const leftZh = CJK.test(left);
      const rightZh = CJK.test(right);
      if (rightZh && !leftZh) {
        const dot = left.lastIndexOf(' · ');
        localized = dot !== -1 && !right.includes('·') ? `${left.slice(0, dot)} · ${right}` : right;
      } else if (leftZh && !rightZh) {
        localized = left;
      }
    }
  }
  return chineseLabels[localized] ?? localized;
}

function localizeSetting<T extends Setting>(setting: T, locale: string, names: Map<string, string>): T {
  const title = applyTemplateName(localizeAdminText(setting.title, locale), names, locale);
  return {
    ...setting,
    title,
    tip: setting.tip ? localizeAdminText(setting.tip, locale) : setting.tip,
    placeholder: setting.placeholder ? localizeAdminText(setting.placeholder, locale) : setting.placeholder,
    options: setting.options?.map((option) => ({
      ...option,
      title: localizeAdminText(option.title, locale),
    })),
  };
}

function applyTemplateName(title: string, names: Map<string, string>, locale: string) {
  if (title.startsWith('Reference Studio · ')) {
    return title.replace('Reference Studio', locale === 'zh' ? '参考工作室' : 'Reference Studio');
  }
  const separator = ' · ';
  const index = title.indexOf(separator);
  if (index > 0) {
    const key = title.slice(0, index);
    const name = names.get(key);
    if (name) {
      const rest = title.slice(index + separator.length);
      const prefix = rest.includes('多视频模板') ? `${name} · ${key}` : name;
      return `${prefix}${separator}${rest}`;
    }
  }
  return title;
}

async function localizedTemplateNames(locale: string) {
  if (!locales.includes(locale)) return new Map<string, string>();
  const catalog = await getTranslations('memeCatalog');
  return new Map(Object.values(catalogFamilies).map((id) => [id, catalog(`items.${id}.name`)]));
}

export async function getSettingTabs(tab: string) {
  const t = await getTranslations('admin.settings');

  const tabs: Tab[] = [
    {
      name: 'general',
      title: t('edit.tabs.general'),
      url: '/admin/settings/general',
      is_active: tab === 'general',
    },
    {
      name: 'home_editorial',
      title: t('homeEditorial.title'),
      url: '/admin/settings/home_editorial',
      is_active: tab === 'home_editorial',
    },
    {
      name: 'home_hero',
      title: t('homeHero.title'),
      url: '/admin/settings/home_hero',
      is_active: tab === 'home_hero',
    },
    {
      name: 'auth',
      title: t('edit.tabs.auth'),
      url: '/admin/settings/auth',
      is_active: tab === 'auth',
    },
    {
      name: 'payment',
      title: t('edit.tabs.payment'),
      url: '/admin/settings/payment',
      is_active: tab === 'payment',
    },
    {
      name: 'email',
      title: t('edit.tabs.email'),
      url: '/admin/settings/email',
      is_active: tab === 'email',
    },
    {
      name: 'storage',
      title: t('edit.tabs.storage'),
      url: '/admin/settings/storage',
      is_active: tab === 'storage',
    },

    {
      name: 'ai',
      title: t('edit.tabs.ai'),
      url: '/admin/settings/ai',
      is_active: tab === 'ai',
    },
    {
      name: 'multi_video_ai',
      title: t('edit.tabs.multi_video_ai'),
      url: '/admin/settings/multi_video_ai',
      is_active: tab === 'multi_video_ai',
    },
    {
      name: 'ai_providers',
      title: t('edit.tabs.ai_providers'),
      url: '/admin/settings/ai_providers',
      is_active: tab === 'ai_providers',
    },
    {
      name: 'analytics',
      title: t('edit.tabs.analytics'),
      url: '/admin/settings/analytics',
      is_active: tab === 'analytics',
    },
    {
      name: 'ads',
      title: t('edit.tabs.ads'),
      url: '/admin/settings/ads',
      is_active: tab === 'ads',
    },
    {
      name: 'affiliate',
      title: t('edit.tabs.affiliate'),
      url: '/admin/settings/affiliate',
      is_active: tab === 'affiliate',
    },
    {
      name: 'customer_service',
      title: t('edit.tabs.customer_service'),
      url: '/admin/settings/customer_service',
      is_active: tab === 'customer_service',
    },
  ];

  return tabs;
}

export async function getSettingGroups() {
  const t = await getTranslations('admin.settings');
  const settingGroups: SettingGroup[] = [
    {
      name: 'appinfo',
      title: t('groups.appinfo'),
      description: 'custom your app info',
      tab: 'general',
    },
    {
      name: 'user_role',
      title: t('groups.user_role'),
      description: 'custom user role settings',
      tab: 'general',
    },
    {
      name: 'credit',
      title: t('groups.credit'),
      description: 'custom credit settings',
      tab: 'general',
    },
    {
      name: 'top_banner',
      title: t('groups.top_banner'),
      description:
        'custom the announcement banner shown at the top of the site',
      tab: 'general',
    },
    {
      name: 'home_editorial',
      title: t('homeEditorial.title'),
      description: t('homeEditorial.description'),
      tab: 'home_editorial',
    },
    {
      name: 'home_hero',
      title: t('homeHero.title'),
      description: t('homeHero.description'),
      tab: 'home_hero',
    },
    {
      name: 'email_auth',
      title: t('groups.email_auth'),
      description: 'custom your email auth settings',
      tab: 'auth',
    },
    {
      name: 'google_auth',
      title: t('groups.google_auth'),
      description: 'custom your google auth settings',
      tab: 'auth',
    },
    {
      name: 'github_auth',
      title: t('groups.github_auth'),
      description: 'custom your github auth settings',
      tab: 'auth',
    },
    {
      name: 'basic_payment',
      title: t('groups.basic_payment'),
      description: 'custom your basic payment settings',
      tab: 'payment',
    },
    {
      name: 'pricing',
      title: t('groups.pricing'),
      description: t('pricingDescriptions.packs'),
      tab: 'payment',
    },
    {
      name: 'subscription_pricing',
      title: t('groups.subscription_pricing'),
      description: t('pricingDescriptions.subscriptions'),
      tab: 'payment',
    },
    {
      name: 'credit_topups',
      title: t('groups.credit_topups'),
      description: t('pricingDescriptions.topups'),
      tab: 'payment',
    },
    {
      name: 'stripe',
      title: t('groups.stripe'),
      description:
        'custom your <a href="https://stripe.com" class="text-primary" target="_blank">Stripe</a> settings',
      tab: 'payment',
    },
    {
      name: 'creem',
      title: t('groups.creem'),
      description:
        'custom your <a href="https://www.creem.io" class="text-primary" target="_blank">Creem</a> settings',
      tab: 'payment',
    },
    {
      name: 'paypal',
      title: t('groups.paypal'),
      description: 'custom your paypal settings',
      tab: 'payment',
    },
    {
      name: 'google_analytics',
      title: t('groups.google_analytics'),
      description:
        'custom your <a href="https://analytics.google.com/" class="text-primary" target="_blank">Google Analytics</a> settings',
      tab: 'analytics',
    },
    {
      name: 'clarity',
      title: t('groups.clarity'),
      description:
        'custom your <a href="https://clarity.microsoft.com/" class="text-primary" target="_blank">Clarity</a> settings',
      tab: 'analytics',
    },
    {
      name: 'plausible',
      title: t('groups.plausible'),
      description:
        'custom your <a href="https://plausible.io/" class="text-primary" target="_blank">Plausible</a> settings',
      tab: 'analytics',
    },
    {
      name: 'openpanel',
      title: t('groups.openpanel'),
      description:
        'custom your <a href="https://openpanel.dev/" class="text-primary" target="_blank">OpenPanel</a> settings',
      tab: 'analytics',
    },
    {
      name: 'vercel_analytics',
      title: t('groups.vercel_analytics'),
      description:
        'custom your <a href="https://vercel.com/docs/analytics/" class="text-primary" target="_blank">Vercel Analytics</a> settings',
      tab: 'analytics',
    },
    {
      name: 'resend',
      title: t('groups.resend'),
      description: 'custom your resend settings',
      tab: 'email',
    },
    {
      name: 'r2',
      title: t('groups.r2'),
      description: 'custom your cloudflare r2 settings',
      tab: 'storage',
    },
    {
      name: 'openrouter',
      title: t('groups.openrouter'),
      description: `Custom <a href="https://openrouter.ai" class="text-primary" target="_blank">OpenRouter</a> settings`,
      tab: 'ai_providers',
    },
    {
      name: 'media_relay',
      title: 'APIKEY.FAN 绘画/视频中转站',
      description:
        'Custom image/video relay settings. API keys remain server-side; models are configured one per line.',
      tab: 'ai_providers',
    },
    {
      name: 'task_relay',
      title: '12API 任务式中转站（Seedance 2.0 / MiniMax-H3）',
      description:
        'Unified async task relay (12ai.org) connection. Supports mixed reference input: template video as motion reference plus up to 9 reference photos. API keys remain server-side.',
      tab: 'ai_providers',
    },
    {
      name: 'replicate',
      title: t('groups.replicate'),
      description: `Custom <a href="https://replicate.com" class="text-primary" target="_blank">Replicate</a> settings`,
      tab: 'ai_providers',
    },
    {
      name: 'fal',
      title: 'Fal',
      description: `Custom <a href="https://fal.ai" class="text-primary" target="_blank">Fal</a> settings`,
      tab: 'ai_providers',
    },
    {
      name: 'fal_models',
      title: 'Fal 模型 Endpoint / Model Endpoints',
      description:
        '填写 fal.ai 的模型接口标识（连接凭证在 Fal 分组配置）。Kling 和 Wan 3.0 的开关、展示与计费在「AI」标签页。',
      tab: 'ai_providers',
    },
    {
      name: 'viral_templates',
      title: '视频模板业务素材 / Template Prompts & Reference Media',
      description:
        'Configure the default prompts, reference media, and model options for each reference-video workflow.',
      tab: 'ai',
    },
    {
      name: 'multi_video_ai',
      title: '多视频系列样本配置 / Multi-Video Template Samples',
      description:
        '每个多视频系列的样本槽位配置（参考视频 / 关键词 / 提示词 / 时长 / 照片数）。标题里的英文关键词与前端系列页一一对应，例如 sasha-la-catrina。上传槽位 1 后前端立即出现「选择一个样本」；各槽位互相独立，按需填写。系列级的提示词兜底、参考音频、可用模型与默认模型仍在「AI业务」标签页。',
      tab: 'multi_video_ai',
    },
    {
      name: 'minimax_business',
      title: 'MiniMax-H3（业务开关）',
      description:
        'MiniMax-H3 的业务开关：是否把所选模板系列的参考音频作为驱动音频传入。音频文件在「视频模板业务素材」分组按系列上传。',
      tab: 'ai',
    },
    {
      name: 'kling_business',
      title: 'Kling O3 Pro Reference（开放/展示/计费）',
      description:
        'Kling 视频转视频模型的业务配置：启用开关、前端显示名称、每秒积分与原声默认值。模型接口标识见「模型接入」标签页。',
      tab: 'ai',
    },
    {
      name: 'wan_business',
      title: 'Wan 3.0 Reference（开放/展示/计费）',
      description:
        'Wan 3.0 视频转视频模型的业务配置：启用开关、前端显示名称与三档分辨率每秒积分单价。计费只按输出秒数，参考视频不计费。模型接口标识见「模型接入」标签页。',
      tab: 'ai',
    },
    {
      name: 'kling_v4_business',
      title: 'Kling v4 Reference（开放/展示/计费）',
      description:
        'Kling v4 参考视频（fal.ai 渠道）的业务配置：启用开关、前端显示名称与 720p、1080p 每秒积分单价。计费只按输出秒数，参考视频不计费。该模型没有 480p，音频由模型直接生成。模型接口标识见「模型接入」标签页。',
      tab: 'ai',
    },
    {
      name: 'happy_wan_business',
      title: 'Happy Wan Reference（开放/展示/计费）',
      description:
        'Happy Wan 参考视频（fal.ai 渠道，独立于 Kling v4）的业务配置：启用开关、前端显示名称与 720p、1080p 每秒积分单价。计费只按输出秒数，参考视频输入秒数不计费。支持 2-15 秒、adaptive/16:9/9:16/1:1 比例，音频由模型生成并提供开关。模型接口标识见「模型接入」标签页。',
      tab: 'ai',
    },
    {
      name: 'baidu',
      title: '百度云 Baidu Cloud',
      description:
        '百度云点播渠道，覆盖 Wan 3.0、Kling Omni 和 Seedance 2.5：填写接口密钥、转存开关和上游模型标识。生成来源和 Seedance 展示在「AI 业务」标签页。',
      tab: 'ai_providers',
    },
    {
      name: 'baidu_business',
      title: '百度云渠道（来源切换/Seedance 2.5）',
      description:
        '按模型切换 Wan 3.0 / Kling O3 的生成来源（fal.ai 或百度云），以及净新增模型 Seedance 2.5 的启用与展示。切换只影响成本侧，用户侧积分不变。',
      tab: 'ai',
    },
    {
      name: 'dev_debug',
      title: '开发者调试 / Developer Debug',
      description:
        '临时调试功能开关。开启后前端会显示对应的调试入口，测试完成后建议关闭。',
      tab: 'ai',
    },
    {
      name: 'adsense',
      title: t('groups.adsense'),
      description: 'custom your adsense settings',
      tab: 'ads',
    },
    {
      name: 'affonso',
      title: t('groups.affonso'),
      description:
        'custom your <a href="https://affonso.io?atp=shipany" class="text-primary" target="_blank">Affonso</a> settings',
      tab: 'affiliate',
    },
    {
      name: 'promotekit',
      title: t('groups.promotekit'),
      description:
        'custom your <a href="https://www.promotekit.com?via=shipany" class="text-primary" target="_blank">PromoteKit</a> settings',
      tab: 'affiliate',
    },
    {
      name: 'crisp',
      title: t('groups.crisp'),
      description:
        'custom your <a href="https://crisp.chat" class="text-primary" target="_blank">Crisp</a> settings',
      tab: 'customer_service',
    },
    {
      name: 'tawk',
      title: t('groups.tawk'),
      description:
        'custom your <a href="https://www.tawk.to" class="text-primary" target="_blank">Tawk</a> settings',
      tab: 'customer_service',
    },
  ];
  const locale = await getLocale();
  if (locale !== 'zh') return settingGroups;
  return settingGroups.map((group) => ({
    ...group,
    title: localizeAdminText(group.title, locale),
    description: group.description ? localizeAdminText(group.description, locale) : group.description,
  }));
}

function buildSettings(): Setting[] {
  const settings: Setting[] = [
    ...referenceSettings(),
    ...multiVideoSettings(),
    {
      name: HOME_EDITORIAL_SETTING,
      title: 'Featured templates',
      type: 'checkbox',
      group: 'home_editorial',
      tab: 'home_editorial',
      attributes: { className: 'grid grid-cols-1 gap-4 py-2 sm:grid-cols-2 xl:grid-cols-3' },
    },
    {
      name: HOME_HERO_SETTING,
      title: 'Homepage video carousel',
      type: 'checkbox',
      group: 'home_hero',
      tab: 'home_hero',
      attributes: { className: 'grid grid-cols-1 gap-4 py-2 sm:grid-cols-2 xl:grid-cols-3' },
    },
    {
      name: 'meme_trend_metadata',
      title: 'Trend source data / 趋势来源数据',
      type: 'textarea',
      group: 'viral_templates',
      tab: 'ai',
      attributes: { rows: 8 },
      placeholder: '{"late-night-cat":{"platform":"TikTok","source":"https://www.tiktok.com/...","views":1000,"addedAt":"2026-11-30","checkedAt":"2026-11-30"}}',
      tip: 'JSON keyed by template slug. Use an HTTPS source URL and YYYY-MM-DD dates. views, checkedAt and the actual preview videoPublishedAt are optional. / 按模板标识填写 JSON。来源须使用 HTTPS，日期格式为 YYYY-MM-DD。播放量、核验日期及预览视频的实际发布日期可选。',
    },
    {
      name: 'app_name',
      title: 'App Name',
      placeholder: 'ShipAny',
      type: 'text',
      group: 'appinfo',
      tab: 'general',
    },
    {
      name: 'app_description',
      title: 'App Description',
      placeholder:
        'ShipAny is a NextJS boilerplate for building AI SaaS startups. ',
      type: 'textarea',
      group: 'appinfo',
      tab: 'general',
    },
    {
      name: 'app_logo',
      title: 'App Logo',
      type: 'upload_image',
      group: 'appinfo',
      tab: 'general',
    },
    {
      name: 'app_preview_image',
      title: 'App Preview Image',
      type: 'upload_image',
      group: 'appinfo',
      tab: 'general',
    },
    {
      name: 'initial_role_enabled',
      title: 'Initial Role Enabled',
      type: 'switch',
      value: 'false',
      group: 'user_role',
      tab: 'general',
      tip: 'whether assign initial role for new user',
    },
    {
      name: 'initial_role_name',
      title: 'Initial Role',
      type: 'select',
      value: 'viewer',
      options: [
        { title: 'Viewer', value: 'viewer' },
        { title: 'Editor', value: 'editor' },
        { title: 'Admin', value: 'admin' },
        { title: 'Super Admin', value: 'super_admin' },
      ],
      group: 'user_role',
      tab: 'general',
      tip: 'the initial role for new user',
    },
    {
      name: 'initial_credits_enabled',
      title: 'Initial Credits Enabled',
      type: 'switch',
      value: 'false',
      group: 'credit',
      tab: 'general',
      tip: 'whether grant initial credits for new user',
    },
    {
      name: 'initial_credits_amount',
      title: 'Initial Credits Amount',
      type: 'number',
      placeholder: '0',
      group: 'credit',
      tab: 'general',
      tip: 'initial credits amount for new user',
    },
    {
      name: 'initial_credits_valid_days',
      title: 'Initial Credits Valid Days',
      type: 'number',
      placeholder: '30',
      group: 'credit',
      tab: 'general',
      tip: 'initial credits will expire after this days',
    },
    {
      name: 'initial_credits_description',
      title: 'Initial Credits Description',
      type: 'text',
      placeholder: 'initial credits for free trial',
      group: 'credit',
      tab: 'general',
      tip: 'description for initial credits',
    },
    {
      name: 'top_banner_enabled',
      title: 'Top Banner Enabled',
      type: 'switch',
      value: 'true',
      group: 'top_banner',
      tab: 'general',
      tip: 'whether show the announcement banner at the top of the site',
    },
    {
      name: 'top_banner_text_en',
      title: 'Banner Text (English)',
      type: 'textarea',
      placeholder: 'Announcement text shown in English. HTML is supported.',
      group: 'top_banner',
      tab: 'general',
      tip: 'leave empty to use the default text from the language file. HTML (e.g. links) is supported.',
    },
    {
      name: 'top_banner_text_zh',
      title: 'Banner Text (Chinese)',
      type: 'textarea',
      placeholder: '中文环境下显示的公告内容，支持 HTML。',
      group: 'top_banner',
      tab: 'general',
      tip: 'leave empty to use the default text from the language file. HTML (e.g. links) is supported.',
    },
    ...locales.filter((code) => code !== 'en' && code !== 'zh').map((code) => ({
      name: `top_banner_text_${code}`,
      title: `Banner Text (${localeNames[code]})`,
      type: 'textarea',
      group: 'top_banner',
      tab: 'general',
    })),
    {
      name: 'email_auth_enabled',
      title: 'Enabled',
      type: 'switch',
      value: 'true',
      group: 'email_auth',
      tab: 'auth',
    },
    {
      name: 'email_verification_enabled',
      title: 'Email Verification Required',
      type: 'switch',
      value: 'false',
      group: 'email_auth',
      tab: 'auth',
      tip: 'Require users to verify their email before they can sign in. Requires a configured email provider (e.g. Resend).',
    },
    {
      name: 'google_auth_enabled',
      title: 'Auth Enabled',
      type: 'switch',
      value: 'false',
      group: 'google_auth',
      tab: 'auth',
    },
    {
      name: 'google_one_tap_enabled',
      title: 'OneTap Enabled',
      type: 'switch',
      value: 'false',
      group: 'google_auth',
      tab: 'auth',
    },
    {
      name: 'google_client_id',
      title: 'Google Client ID',
      type: 'text',
      placeholder: '',
      group: 'google_auth',
      tab: 'auth',
    },
    {
      name: 'google_client_secret',
      title: 'Google Client Secret',
      type: 'password',
      placeholder: '',
      group: 'google_auth',
      tab: 'auth',
    },
    {
      name: 'github_auth_enabled',
      title: 'Auth Enabled',
      type: 'switch',
      group: 'github_auth',
      tab: 'auth',
    },
    {
      name: 'github_client_id',
      title: 'Github Client ID',
      type: 'text',
      placeholder: '',
      group: 'github_auth',
      tab: 'auth',
    },
    {
      name: 'github_client_secret',
      title: 'Github Client Secret',
      type: 'password',
      placeholder: '',
      group: 'github_auth',
      tab: 'auth',
    },
    {
      name: 'select_payment_enabled',
      title: 'Select Payment Method Enabled',
      type: 'switch',
      value: 'false',
      tip: 'whether allow users to select payment method, if disabled, the default payment provider will be used',
      placeholder: '',
      group: 'basic_payment',
      tab: 'payment',
    },
    {
      name: 'default_payment_provider',
      title: 'Default Payment Provider',
      type: 'select',
      value: 'stripe',
      options: [
        {
          title: 'Stripe',
          value: 'stripe',
        },
        {
          title: 'Creem',
          value: 'creem',
        },
        {
          title: 'Paypal',
          value: 'paypal',
        },
      ],
      tip: 'Choose the default payment provider to use',
      group: 'basic_payment',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_plus_monthly_amount',
      title: 'Plus 月付金额（美分）',
      type: 'number',
      value: 1990,
      placeholder: '1990',
      tip: 'Plus 月付套餐实际收款金额，单位为美分：1990 = $19.90。留空或为 0 时使用代码内置价格。修改后前台显示与 Stripe 实际收款金额同步生效。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_plus_monthly_price',
      title: 'Plus 月付显示价格',
      type: 'text',
      value: '$19.9',
      placeholder: '$19.9',
      tip: '前台套餐卡片上显示的价格文本。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_plus_monthly_credits',
      title: 'Plus 月付赠送积分',
      type: 'number',
      value: 200,
      placeholder: '200',
      tip: '支付成功后发放的积分数。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_pro_monthly_amount',
      title: 'Pro 月付金额（美分）',
      type: 'number',
      value: 3990,
      placeholder: '3990',
      tip: 'Pro 月付套餐实际收款金额，单位为美分：3990 = $39.90。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_pro_monthly_price',
      title: 'Pro 月付显示价格',
      type: 'text',
      value: '$39.9',
      placeholder: '$39.9',
      tip: '前台套餐卡片上显示的价格文本。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_pro_monthly_credits',
      title: 'Pro 月付赠送积分',
      type: 'number',
      value: 500,
      placeholder: '500',
      tip: '支付成功后发放的积分数。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_plus_yearly_amount',
      title: 'Plus 年付金额（美分）',
      type: 'number',
      value: 18900,
      placeholder: '18900',
      tip: 'Plus 年付套餐实际收款金额，单位为美分：18900 = $189.00。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_plus_yearly_price',
      title: 'Plus 年付显示价格',
      type: 'text',
      value: '$189',
      placeholder: '$189',
      tip: '前台套餐卡片上显示的价格文本。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_plus_yearly_credits',
      title: 'Plus 年付赠送积分',
      type: 'number',
      value: 2400,
      placeholder: '2400',
      tip: '支付成功后发放的积分数。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_pro_yearly_amount',
      title: 'Pro 年付金额（美分）',
      type: 'number',
      value: 37900,
      placeholder: '37900',
      tip: 'Pro 年付套餐实际收款金额，单位为美分：37900 = $379.00。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_pro_yearly_price',
      title: 'Pro 年付显示价格',
      type: 'text',
      value: '$379',
      placeholder: '$379',
      tip: '前台套餐卡片上显示的价格文本。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_pro_yearly_credits',
      title: 'Pro 年付赠送积分',
      type: 'number',
      value: 6000,
      placeholder: '6000',
      tip: '支付成功后发放的积分数。',
      group: 'subscription_pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_credits_once_starter_amount',
      title: '一次性 Starter 金额（美分）',
      type: 'number',
      value: 990,
      placeholder: '990',
      tip: '价格页一次性积分包里 Starter 的实际收款，单位为美分：990 = $9.90。留空或为 0 时使用代码内置价格。只影响这一档一次性积分，不改变月付、年付会员和自定义积分加购。',
      group: 'pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_credits_once_starter_credits',
      title: '一次性 Starter 积分',
      type: 'number',
      value: 90,
      placeholder: '90',
      tip: '支付成功后一次性发放的积分，用于视频生成，不过期。',
      group: 'pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_credits_once_popular_amount',
      title: '一次性 Popular 金额（美分）',
      type: 'number',
      value: 1990,
      placeholder: '1990',
      tip: '价格页一次性积分包里 Popular 的实际收款，单位为美分：1990 = $19.90。',
      group: 'pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_credits_once_popular_credits',
      title: '一次性 Popular 积分',
      type: 'number',
      value: 200,
      placeholder: '200',
      tip: '支付成功后一次性发放的积分，用于视频生成，不过期。',
      group: 'pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_credits_once_creator_amount',
      title: '一次性 Creator 金额（美分）',
      type: 'number',
      value: 3990,
      placeholder: '3990',
      tip: '价格页一次性积分包里 Creator 的实际收款，单位为美分：3990 = $39.90。',
      group: 'pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_credits_once_creator_credits',
      title: '一次性 Creator 积分',
      type: 'number',
      value: 480,
      placeholder: '480',
      tip: '支付成功后一次性发放的积分，用于视频生成，不过期。',
      group: 'pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_credits_once_max_amount',
      title: '一次性 Max 金额（美分）',
      type: 'number',
      value: 6990,
      placeholder: '6990',
      tip: '价格页一次性积分包里 Max 的实际收款，单位为美分：6990 = $69.90。',
      group: 'pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_plan_credits_once_max_credits',
      title: '一次性 Max 积分',
      type: 'number',
      value: 950,
      placeholder: '950',
      tip: '支付成功后一次性发放的积分，用于视频生成，不过期。',
      group: 'pricing',
      tab: 'payment',
    },
    {
      name: 'pricing_credits_per_usd',
      title: '积分加购汇率（1 美元 = N 积分）',
      type: 'number',
      value: 12,
      placeholder: '12',
      tip: '用户单独购买积分时的汇率：1 美元 = N 积分。默认 12。改完立即对新的加购订单生效。注意：若后台已保存过该配置，以已保存值为准。',
      group: 'credit_topups',
      tab: 'payment',
    },
    ...(['480p', '720p', '1080p'] as const).flatMap((resolution) => ([8, 12, 15, 30] as const).map((duration) => ({
      name: `video_cost_${resolution}_${duration}`,
      title: `图生视频 ${resolution} / ${duration} 秒消耗积分`,
      type: 'number',
      value: ({ '480p:8': 6, '480p:12': 10, '480p:15': 12, '480p:30': 24, '720p:8': 8, '720p:12': 12, '720p:15': 15, '720p:30': 30, '1080p:8': 12, '1080p:12': 15, '1080p:15': 18, '1080p:30': 36 } as Record<string, number>)[`${resolution}:${duration}`],
      placeholder: '8',
      tip: '图生视频对应清晰度和时长的单次消耗积分。计费按时长进档：不超过 8 秒按 8 秒档扣，8~12 秒按 12 秒档扣，12~15 秒按 15 秒档扣，超过 15 秒按 30 秒档扣。',
      group: 'pricing',
      tab: 'payment',
    }))),
    {
      name: 'stripe_enabled',
      title: 'Stripe Enabled',
      type: 'switch',
      value: 'false',
      placeholder: '',
      group: 'stripe',
      tab: 'payment',
    },
    {
      name: 'stripe_publishable_key',
      title: 'Stripe Publishable Key',
      type: 'text',
      placeholder: 'pk_xxx',
      group: 'stripe',
      tab: 'payment',
    },
    {
      name: 'stripe_secret_key',
      title: 'Stripe Secret Key',
      type: 'password',
      placeholder: 'sk_xxx',
      group: 'stripe',
      tab: 'payment',
    },
    {
      name: 'stripe_signing_secret',
      title: 'Stripe Signing Secret',
      type: 'password',
      placeholder: 'whsec_xxx',
      tip: 'Stripe Signing Secret is used to verify the webhook notification from Stripe',
      group: 'stripe',
      tab: 'payment',
    },
    {
      name: 'stripe_payment_methods',
      title: 'Stripe Payment Methods',
      type: 'checkbox',
      tip: 'If not set, only card payment method will be enabled.',
      options: [
        { title: 'Card', value: 'card' },
        { title: 'Wechat Pay', value: 'wechat_pay' },
        { title: 'Alipay', value: 'alipay' },
      ],
      value: ['card'],
      group: 'stripe',
      tab: 'payment',
    },
    {
      name: 'stripe_promotion_codes',
      title: 'Stripe Promotion Codes',
      type: 'textarea',
      attributes: {
        rows: 6,
      },
      placeholder: `{
  "starter": "promo_xxx",
  "standard-monthly": "promo_xxx",
  "premium-yearly": "promo_xxx"
}`,
      group: 'stripe',
      tab: 'payment',
      tip: 'Map the product_id in pricing table to <a href="https://dashboard.stripe.com/coupons" class="text-primary" target="_blank">promotion_code</a> created in Stripe. Must be a valid JSON object.',
    },
    {
      name: 'stripe_allow_promotion_codes',
      title: 'Stripe Allow Promotion Codes',
      type: 'switch',
      value: 'false',
      group: 'stripe',
      tab: 'payment',
      tip: 'Whether allow users to input custom promotion code, only works when no pre-set promotion code is provided',
    },
    {
      name: 'creem_enabled',
      title: 'Creem Enabled',
      type: 'switch',
      value: 'false',
      group: 'creem',
      tab: 'payment',
    },
    {
      name: 'creem_environment',
      title: 'Creem Environment',
      type: 'select',
      value: 'sandbox',
      options: [
        { title: 'Sandbox', value: 'sandbox' },
        { title: 'Production', value: 'production' },
      ],
      group: 'creem',
      tab: 'payment',
    },
    {
      name: 'creem_api_key',
      title: 'Creem API Key',
      type: 'password',
      placeholder: 'creem_xxx',
      group: 'creem',
      tab: 'payment',
    },
    {
      name: 'creem_signing_secret',
      title: 'Creem Signing Secret',
      type: 'password',
      placeholder: 'whsec_xxx',
      group: 'creem',
      tab: 'payment',
      tip: 'Creem Signing Secret is used to verify the webhook notification from Creem',
    },
    {
      name: 'creem_product_ids',
      title: 'Creem Product IDs Mapping',
      type: 'textarea',
      attributes: {
        rows: 6,
      },
      placeholder: `{
  "starter": "prod_xxx",
  "standard-monthly": "prod_xxx",
  "premium-yearly": "prod_xxx"
}`,
      group: 'creem',
      tab: 'payment',
      tip: 'Map the product_id in pricing table to <a href="https://www.creem.io/dashboard/products" class="text-primary" target="_blank">payment_product_id</a> created in Creem. Must be a valid JSON object.',
    },
    {
      name: 'paypal_enabled',
      title: 'Paypal Enabled',
      type: 'switch',
      value: 'false',
      group: 'paypal',
      tab: 'payment',
    },
    {
      name: 'paypal_environment',
      title: 'Paypal Environment',
      type: 'select',
      value: 'sandbox',
      options: [
        { title: 'Sandbox', value: 'sandbox' },
        { title: 'Production', value: 'production' },
      ],
      group: 'paypal',
      tab: 'payment',
    },
    {
      name: 'paypal_client_id',
      title: 'Paypal Client ID',
      type: 'text',
      placeholder: 'paypal_xxx',
      group: 'paypal',
      tab: 'payment',
    },
    {
      name: 'paypal_client_secret',
      title: 'Paypal Client Secret',
      type: 'password',
      placeholder: 'paypal_xxx',
      group: 'paypal',
      tab: 'payment',
    },
    {
      name: 'paypal_webhook_id',
      title: 'Paypal Webhook ID',
      type: 'text',
      placeholder: 'xxx',
      tip: 'PayPal Webhook ID is used to verify the webhook notification from PayPal. You can find it in PayPal Developer Dashboard > Webhooks.',
      group: 'paypal',
      tab: 'payment',
    },
    {
      name: 'google_analytics_id',
      title: 'Google Analytics ID',
      type: 'text',
      placeholder: '',
      group: 'google_analytics',
      tab: 'analytics',
    },
    {
      name: 'clarity_id',
      title: 'Clarity ID',
      type: 'text',
      placeholder: '',
      group: 'clarity',
      tab: 'analytics',
    },
    {
      name: 'plausible_domain',
      title: 'Plausible Domain（旧版字段，可留空）',
      type: 'text',
      placeholder: 'shipany.site',
      group: 'plausible',
      tab: 'analytics',
    },
    {
      name: 'plausible_src',
      title: 'Plausible Script Src',
      type: 'url',
      placeholder: 'https://plausible.io/js/pa-XXXX.js',
      group: 'plausible',
      tab: 'analytics',
    },
    {
      name: 'openpanel_client_id',
      title: 'OpenPanel Client ID',
      type: 'text',
      placeholder: '',
      group: 'openpanel',
      tab: 'analytics',
    },
    {
      name: 'vercel_analytics_enabled',
      title: 'Enabled',
      type: 'switch',
      value: 'false',
      group: 'vercel_analytics',
      tab: 'analytics',
    },
    {
      name: 'resend_api_key',
      title: 'Resend API Key',
      type: 'password',
      placeholder: '',
      group: 'resend',
      tab: 'email',
    },
    {
      name: 'resend_sender_email',
      title: 'Resend Sender Email',
      type: 'text',
      placeholder: 'ShipAny Two <no-reply@mail.shipany.site>',
      group: 'resend',
      tab: 'email',
    },
    {
      name: 'r2_access_key',
      title: 'Cloudflare Access Key',
      type: 'text',
      placeholder: '',
      group: 'r2',
      tab: 'storage',
    },
    {
      name: 'r2_secret_key',
      title: 'Cloudflare Secret Key',
      type: 'password',
      placeholder: '',
      group: 'r2',
      tab: 'storage',
    },
    {
      name: 'r2_bucket_name',
      title: 'Bucket Name',
      type: 'text',
      placeholder: '',
      group: 'r2',
      tab: 'storage',
    },
    {
      name: 'r2_upload_path',
      title: 'Upload Path',
      type: 'text',
      placeholder: 'uploads',
      tip: 'The path to upload files to, leave empty to use the default upload path. Example: uploads/foo/bar',
      group: 'r2',
      tab: 'storage',
    },
    {
      name: 'r2_endpoint',
      title: 'Endpoint',
      type: 'url',
      placeholder: 'https://<account-id>.r2.cloudflarestorage.com',
      tip: 'Leave empty to use the default R2 endpoint',
      group: 'r2',
      tab: 'storage',
    },
    {
      name: 'r2_domain',
      title: 'Domain',
      type: 'url',
      placeholder: '',
      group: 'r2',
      tab: 'storage',
    },
    {
      name: 'openrouter_api_key',
      title: 'OpenRouter API Key',
      type: 'password',
      placeholder: 'sk-or-xxx',
      group: 'openrouter',
      tab: 'ai_providers',
    },
    {
      name: 'openrouter_base_url',
      title: 'OpenRouter Base URL',
      type: 'url',
      placeholder: 'https://openrouter.ai/api/v1',
      tip: 'Set any OpenAI compatible API URL, leave empty to use the default OpenRouter API URL',
      group: 'openrouter',
      tab: 'ai_providers',
    },
    {
      name: 'chat_models',
      title: '聊天模型 / Chat Models',
      type: 'textarea',
      attributes: { rows: 6 },
      placeholder: 'gpt-6-sol | GPT\nclaude-opus-5-5 | Claude',
      tip: '每行：模型ID | 显示名称。名称可省略；留空保留模板默认模型。One model per line: model ID | display name.',
      group: 'openrouter',
      tab: 'ai_providers',
    },
    {
      name: 'media_relay_enabled',
      title: '启用中转站 / Enable Media Relay',
      type: 'switch',
      value: 'false',
      group: 'media_relay',
      tab: 'ai_providers',
    },
    {
      name: 'media_relay_image_base_url',
      title: '绘画 Base URL / Image Base URL',
      type: 'url',
      placeholder: 'https://api.apikey.fan/v1',
      tip: '绘画中转站的接口地址，需要包含 /v1，不要包含 /images/generations 等具体路径。留空时使用下方旧的共享接口地址。',
      group: 'media_relay',
      tab: 'ai_providers',
    },
    {
      name: 'media_relay_image_api_key',
      title: '绘画 API Key / Image API Key',
      type: 'password',
      placeholder: 'sk-xxx',
      group: 'media_relay',
      tab: 'ai_providers',
    },
    {
      name: 'media_relay_image_models',
      title: '绘画模型 / Image Models',
      type: 'textarea',
      attributes: { rows: 5 },
      placeholder: 'gpt-image-2 | GPT Image | text-to-image,image-to-image',
      tip: '每行填写：模型标识 | 显示名称 | 生成方式。第三列可以省略，默认同时支持文生图和图生图。留空则不启用绘画。接口需要兼容 OpenAI 图片格式。如果结果是 Base64，需要先配置存储。',
      group: 'media_relay',
      tab: 'ai_providers',
    },
    {
      name: 'media_relay_video_base_url',
      title: '视频 Base URL / Video Base URL',
      type: 'url',
      placeholder: 'https://api.apikey.fan/v1',
      tip: '视频中转站的接口地址，需要包含 /v1，不要包含 /videos/generations 等具体路径。留空时使用下方旧的共享接口地址。',
      group: 'media_relay',
      tab: 'ai_providers',
    },
    {
      name: 'media_relay_video_api_key',
      title: '视频 API Key / Video API Key',
      type: 'password',
      placeholder: 'sk-xxx',
      group: 'media_relay',
      tab: 'ai_providers',
    },
    {
      name: 'media_relay_video_models',
      title: '视频模型 / Video Models',
      type: 'textarea',
      attributes: { rows: 5 },
      placeholder: 'grok-imagine-video | Grok Video | text-to-video,image-to-video',
      tip: '每行填写：模型标识 | 显示名称 | 生成方式。第三列可以省略，默认同时支持文生视频和图生视频。留空则不启用视频。需要兼容 APIKEY.FAN 的 /videos/generations 异步协议，不支持视频转视频。默认 720p、8 秒，积分沿用模板价格。',
      group: 'media_relay',
      tab: 'ai_providers',
    },
    {
      name: 'task_relay_enabled',
      title: '启用任务式中转站 / Enable Task Relay (12API)',
      type: 'switch',
      value: 'false',
      group: 'task_relay',
      tab: 'ai_providers',
    },
    {
      name: 'task_relay_base_url',
      title: 'Base URL / 任务接口地址',
      type: 'url',
      placeholder: 'https://cdn.12ai.org',
      tip: '统一异步任务接口的基础地址，不含 /v1/task/submit 路径。当前支持 12ai.org（Seedance 2.0、MiniMax-H3）。',
      group: 'task_relay',
      tab: 'ai_providers',
    },
    {
      name: 'task_relay_api_key',
      title: 'API Key / 任务接口密钥',
      type: 'password',
      placeholder: 'sk-xxx',
      group: 'task_relay',
      tab: 'ai_providers',
    },
    {
      name: 'task_relay_video_models',
      title: '视频模型 / Video Models',
      type: 'textarea',
      attributes: { rows: 5 },
      placeholder: 'seedance-2.0\nMiniMax-H3',
      tip: '每行一个模型 ID（大小写敏感，MiniMax-H3 必须带大写），显示名称自动生成；也可写 "模型ID | 显示名称" 自定义。需兼容 12API /v1/task/submit 统一异步协议。支持参考图 + 参考视频混合输入，模板视频自动作为参考视频（Omni 系自动用 ≤10 秒版本）。前端按时长/分辨率自动切换档位：Seedance 仅 720p；MiniMax-H3 支持 768P/2K（按 720p/1080p 档计费）；gemini-omni 系支持 360p/720p/1080p + 3-10 秒（按 8 秒档单价线性计费）。',
      group: 'task_relay',
      tab: 'ai_providers',
    },
    {
      name: 'minimax_h3_reference_audio_enabled',
      title: '启用 MiniMax-H3 系列参考音频 / Use Family Reference Audio',
      type: 'switch',
      value: 'true',
      group: 'minimax_business',
      tab: 'ai',
      tip: '开启后，选用 MiniMax-H3 时会把该模板系列上传的参考音频作为驱动音频，用来带动口型和声音风格。系列没有音频时不传。关闭后完全不传音频，由模型自行生成。',
    },
    {
      name: 'viral_show_model_selector',
      title: '参考视频工作室显示模型 / Show Models in Reference Studio',
      type: 'switch',
      value: 'true',
      group: 'viral_templates',
      tab: 'ai',
      tip: '此开关控制参考视频工作室的模型选择器。首页和梗视频模板页始终使用后台配置的模型。',
    },
    {
      name: 'debug_show_request_payload',
      title: '显示生成弹窗调试按钮 / Show Debug Button in Generation Dialog',
      type: 'switch',
      value: 'false',
      group: 'dev_debug',
      tab: 'ai',
      tip: '开启后，视频生成窗口底部会显示「调试：查看请求参数」。点击可以查看即将发给模型的完整请求。关闭后按钮隐藏，不影响生成。测试完成后请关闭。',
    },
    {
      name: 'replicate_api_token',
      title: 'Replicate API Token',
      type: 'password',
      placeholder: 'r8_xxx',
      group: 'replicate',
      tab: 'ai_providers',
    },
    {
      name: 'replicate_custom_storage',
      title: 'Replicate Custom Storage',
      type: 'switch',
      value: 'false',
      group: 'replicate',
      tab: 'ai_providers',
      tip: 'Use custom storage to save files generated by Replicate',
    },
    {
      name: 'fal_api_key',
      title: 'Fal API Key',
      type: 'password',
      placeholder: 'fal_xxx',
      group: 'fal',
      tip: 'Fal API Key is used to access the Fal API',
      tab: 'ai_providers',
    },
    {
      name: 'fal_custom_storage',
      title: 'Fal Custom Storage',
      type: 'switch',
      value: 'false',
      group: 'fal',
      tab: 'ai_providers',
      tip: 'Use custom storage to save files generated by Fal',
    },
    {
      name: 'fal_kling_reference_enabled',
      title: '启用 Kling O3 Pro Reference / Enable Kling O3 Pro Reference',
      type: 'switch',
      value: 'false',
      group: 'kling_business',
      tab: 'ai',
      tip: '开启后前端生成器会出现「Kling O3 Pro Reference」视频转视频模型（复用 Fal API Key）。关闭时完全不出现，不影响其他模型。',
    },
    {
      name: 'fal_kling_reference_model',
      title: 'Kling O3 Pro Reference 模型 ID / Model ID',
      type: 'text',
      value: 'fal-ai/kling-video/o3/pro/video-to-video/reference',
      placeholder: 'fal-ai/kling-video/o3/pro/video-to-video/reference',
      group: 'fal_models',
      tab: 'ai_providers',
      tip: '这是 fal.ai 的模型接口标识，保持默认即可。上游更换版本时，把这里改成新的标识，查询会自动使用完整标识。',
    },
    {
      name: 'fal_kling_reference_title',
      title: '前端显示名称 / Display Title',
      type: 'text',
      value: 'Kling O3 Pro Reference',
      placeholder: 'Kling O3 Pro Reference',
      group: 'kling_business',
      tab: 'ai',
    },
    {
      name: 'fal_kling_reference_credits_per_second',
      title: '每秒积分 / Credits Per Second',
      type: 'text',
      value: '2.016',
      placeholder: '2.016',
      group: 'kling_business',
      tab: 'ai',
      tip: '按生成视频秒数计费：积分 = 时长(3-15秒) × 每秒积分，向上取整。默认 2.016 积分/秒（上游 $0.168/秒 × 12 积分/美元），可自行调整。',
    },
    {
      name: 'fal_kling_reference_keep_audio',
      title: '默认保留参考视频原声 / Keep Audio By Default',
      type: 'switch',
      value: 'true',
      group: 'kling_business',
      tab: 'ai',
      tip: '开启时自动保留参考视频的音频。',
    },
    {
      name: 'fal_wan_reference_enabled',
      title: '启用 Wan 3.0 Reference / Enable Wan 3.0 Reference',
      type: 'switch',
      value: 'false',
      group: 'wan_business',
      tab: 'ai',
      tip: '开启后前端生成器会出现「Wan 3.0 Reference」视频转视频模型（复用上方 Fal API Key）。关闭时完全不出现，不影响其他模型。',
    },
    {
      name: 'fal_wan_reference_model',
      title: 'Wan 3.0 Reference 模型 ID / Model ID',
      type: 'text',
      value: 'alibaba/wan-3.0/reference-to-video',
      placeholder: 'alibaba/wan-3.0/reference-to-video',
      group: 'fal_models',
      tab: 'ai_providers',
      tip: '这是 fal.ai 的模型接口标识，保持默认即可。上游更换版本时，把这里改成新的标识。',
    },
    {
      name: 'fal_wan_reference_title',
      title: '前端显示名称 / Display Title',
      type: 'text',
      value: 'Wan 3.0 Reference',
      placeholder: 'Wan 3.0 Reference',
      group: 'wan_business',
      tab: 'ai',
    },
    {
      name: 'fal_wan_reference_allow_generated_audio',
      title: '允许自动生成音频 / Allow Automatic Audio',
      type: 'switch',
      value: 'true',
      group: 'wan_business',
      tab: 'ai',
      tip: '有系列参考音频时优先使用参考音频。没有参考音频时，此开关控制是否自动生成音频。',
    },
    {
      name: 'fal_wan_reference_credits_per_second_480p',
      title: '480p 每秒积分 / Credits Per Second (480p)',
      type: 'text',
      value: '4',
      placeholder: '4',
      group: 'wan_business',
      tab: 'ai',
      tip: '480p 输出按秒计费单价。默认 4 积分/秒，参考视频不计费，可自行调整。',
    },
    {
      name: 'fal_wan_reference_credits_per_second_720p',
      title: '720p 每秒积分 / Credits Per Second (720p)',
      type: 'text',
      value: '5',
      placeholder: '5',
      group: 'wan_business',
      tab: 'ai',
      tip: '720p 输出按秒计费单价。默认 5 积分/秒，参考视频不计费，可自行调整。',
    },
    {
      name: 'fal_wan_reference_credits_per_second_1080p',
      title: '1080p 每秒积分 / Credits Per Second (1080p)',
      type: 'text',
      value: '6',
      placeholder: '6',
      group: 'wan_business',
      tab: 'ai',
      tip: '1080p 输出按秒计费单价。默认 6 积分/秒，参考视频不计费，可自行调整。',
    },
    {
      name: 'fal_kling_v4_enabled',
      title: '启用 Kling v4 Reference / Enable Kling v4 Reference',
      type: 'switch',
      value: 'false',
      group: 'kling_v4_business',
      tab: 'ai',
      tip: '开启后前端生成器会出现「Kling v4 Reference」视频转视频模型（复用上方 Fal API Key，仅 fal.ai 渠道）。关闭时完全不出现，不影响其他模型。开启后请到 AI 业务各系列「可用模型」里勾选它。',
    },
    {
      name: 'fal_kling_v4_model',
      title: 'Kling v4 Reference 模型 ID / Model ID',
      type: 'text',
      value: 'kling/v4/reference-to-video',
      placeholder: 'kling/v4/reference-to-video',
      group: 'fal_models',
      tab: 'ai_providers',
      tip: '这是 fal.ai 的模型接口标识，保持默认即可。上游更换版本时改成新的标识。进度查询会自动使用提交后返回的状态地址和结果地址。',
    },
    {
      name: 'fal_kling_v4_title',
      title: '前端显示名称 / Display Title',
      type: 'text',
      value: 'Kling v4 Reference',
      placeholder: 'Kling v4 Reference',
      group: 'kling_v4_business',
      tab: 'ai',
    },
    {
      name: 'fal_kling_v4_reference_credits_per_second_720p',
      title: '720p 每秒积分 / Credits Per Second (720p)',
      type: 'text',
      value: '2.256',
      placeholder: '2.256',
      group: 'kling_v4_business',
      tab: 'ai',
      tip: '720p 输出按秒计费单价。默认 2.256 积分/秒（上游带参考视频 $0.094/秒、最低按 2 倍输出秒数计费 → 有效 $0.188/秒 × 12 积分/美元），可自行调整。',
    },
    {
      name: 'fal_kling_v4_reference_credits_per_second_1080p',
      title: '1080p 每秒积分 / Credits Per Second (1080p)',
      type: 'text',
      value: '3.384',
      placeholder: '3.384',
      group: 'kling_v4_business',
      tab: 'ai',
      tip: '1080p 输出按秒计费单价。默认 3.384 积分/秒（上游带参考视频 $0.141/秒、最低按 2 倍输出秒数计费 → 有效 $0.282/秒 × 12 积分/美元），可自行调整。',
    },
    {
      name: 'fal_happy_wan_enabled',
      title: '启用 Happy Wan Reference / Enable Happy Wan Reference',
      type: 'switch',
      value: 'false',
      group: 'happy_wan_business',
      tab: 'ai',
      tip: '开启后前端生成器会出现「Happy Wan Reference」视频转视频模型（复用上方 Fal API Key，仅 fal.ai 渠道）。关闭时完全不出现，不影响 Kling v4 等其他模型。开启后请到 AI 业务各系列「可用模型」里勾选它。',
    },
    {
      name: 'fal_happy_wan_title',
      title: '前端显示名称 / Display Title',
      type: 'text',
      value: 'Happy Wan Reference',
      placeholder: 'Happy Wan Reference',
      group: 'happy_wan_business',
      tab: 'ai',
    },
    {
      name: 'fal_happy_wan_reference_credits_per_second_720p',
      title: '720p 每秒积分 / Credits Per Second (720p)',
      type: 'text',
      value: '2.4',
      placeholder: '2.4',
      group: 'happy_wan_business',
      tab: 'ai',
      tip: '720p 输出按秒计费单价。默认 2.4 积分/秒（上游输出+参考视频输入均按 $0.10/秒计费，参考时长与输出相当时有效 $0.20/秒 × 12 积分/美元；上游限时 5 折至 2026-12-14），可自行调整。',
    },
    {
      name: 'fal_happy_wan_reference_credits_per_second_1080p',
      title: '1080p 每秒积分 / Credits Per Second (1080p)',
      type: 'text',
      value: '4.8',
      placeholder: '4.8',
      group: 'happy_wan_business',
      tab: 'ai',
      tip: '1080p 输出按秒计费单价。默认 4.8 积分/秒（上游输出+参考视频输入均按 $0.20/秒计费，参考时长与输出相当时有效 $0.40/秒 × 12 积分/美元；上游限时 5 折至 2026-12-14），可自行调整。',
    },
    {
      name: 'fal_happy_wan_model',
      title: 'Happy Wan Reference 模型 ID / Model ID',
      type: 'text',
      value: 'alibaba/happy-wan/reference-to-video',
      placeholder: 'alibaba/happy-wan/reference-to-video',
      group: 'fal_models',
      tab: 'ai_providers',
      tip: '这是 fal.ai 的模型接口标识，保持默认即可。上游更换版本时改成新的标识。进度查询会自动使用提交后返回的状态地址和结果地址。',
    },
    {
      name: 'baidu_api_key',
      title: '百度云 API Key / Baidu Cloud API Key',
      type: 'password',
      placeholder: 'bce-v3/ALTAK-xxx/xxx',
      group: 'baidu',
      tab: 'ai_providers',
      tip: '百度云 VOD v3 接口的 API Key（Bearer Token），填写后「百度云」渠道才会注册。Wan 3.0 / Kling / Seedance 2.5 三个通道共用。',
    },
    {
      name: 'baidu_custom_storage',
      title: '百度云自定义存储 / Baidu Custom Storage',
      type: 'switch',
      value: 'true',
      group: 'baidu',
      tab: 'ai_providers',
      tip: '百度云生成的视频链接 24 小时后失效，默认开启：生成完成后自动转存到自己的存储。除非明确知道风险，请不要关闭。',
    },
    {
      name: 'baidu_wan_source',
      title: 'Wan 3.0 生成来源 / Wan 3.0 Source',
      type: 'select',
      value: 'fal',
      options: [
        { title: 'fal.ai', value: 'fal' },
        { title: '百度云 Baidu Cloud', value: 'baidu' },
      ],
      group: 'baidu_business',
      tab: 'ai',
      tip: '切换 Wan 3.0 Reference（模型 ID 不变）实际调用的渠道：fal.ai 走 Fal API Key，百度云走上方百度云 API Key。只影响成本侧，用户侧积分不变。',
    },
    {
      name: 'baidu_kling_source',
      title: 'Kling O3 生成来源 / Kling O3 Source',
      type: 'select',
      value: 'fal',
      options: [
        { title: 'fal.ai', value: 'fal' },
        { title: '百度云 Baidu Cloud', value: 'baidu' },
      ],
      group: 'baidu_business',
      tab: 'ai',
      tip: '切换 Kling O3 Pro Reference（模型 ID 不变）实际调用的渠道。注意：百度云可灵参考视频仅支持 3~8 秒、16:9 或 9:16 的 1080P MP4/MOV（≤200MB、仅 1 段），且视频定制主体仅支持 kling-video-o3 及之后模型；首次使用该系列参考视频时需先创建主体（约 1-2 分钟，之后自动复用缓存）。',
    },
    {
      name: 'baidu_kling_mode',
      title: '百度云可灵生成模式 / Baidu Kling Mode',
      type: 'select',
      value: 'std',
      options: [
        { title: 'std（标准，更快更便宜）', value: 'std' },
        { title: 'pro（专业）', value: 'pro' },
      ],
      group: 'baidu_business',
      tab: 'ai',
      tip: '百度云可灵 Omni 的生成模式。标准模式更快、更便宜，专业模式质量更高，请按百度云的计费自行选择。',
    },
    {
      name: 'baidu_wan_model',
      title: '百度云 Wan 3.0 模型 ID / Baidu Wan Model',
      type: 'text',
      value: 'wan3.0-video-prime',
      placeholder: 'wan3.0-video-prime',
      group: 'baidu',
      tab: 'ai_providers',
      tip: '百度云百炼视频合成接口使用的模型标识，保持默认即可。如需换成其他版本，在这里修改。',
    },
    {
      name: 'baidu_kling_model',
      title: '百度云可灵模型 ID / Baidu Kling Model',
      type: 'text',
      value: 'kling-v3-omni',
      placeholder: 'kling-v3-omni',
      group: 'baidu',
      tab: 'ai_providers',
      tip: '百度云可灵 Omni 使用的模型标识，保持默认即可。',
    },
    {
      name: 'baidu_seedance_enabled',
      title: '启用 Seedance 2.5 / Enable Seedance 2.5',
      type: 'switch',
      value: 'false',
      group: 'baidu_business',
      tab: 'ai',
      tip: '开启后前端生成器会出现「Seedance 2.5」视频转视频模型（复用上方百度云 API Key，净新增模型）。开启后请到 AI 业务各系列「可用模型」里勾选它。',
    },
    {
      name: 'baidu_seedance_title',
      title: 'Seedance 2.5 前端显示名称 / Display Title',
      type: 'text',
      value: 'Seedance 2.5',
      placeholder: 'Seedance 2.5',
      group: 'baidu_business',
      tab: 'ai',
    },
    {
      name: 'baidu_seedance_model',
      title: '百度云 Seedance 模型 ID / Baidu Seedance Model',
      type: 'text',
      value: 'doubao-seedance-2-5-260628',
      placeholder: 'doubao-seedance-2-5-260628',
      group: 'baidu',
      tab: 'ai_providers',
      tip: '百度云 Seedance 网关使用的模型标识，保持默认即可。',
    },
    {
      name: 'adsense_code',
      title: 'Adsense Code',
      type: 'text',
      placeholder: 'ca-pub-xxx',
      group: 'adsense',
      tab: 'ads',
    },
    {
      name: 'affonso_enabled',
      title: 'Affonso Enabled',
      type: 'switch',
      value: 'false',
      group: 'affonso',
      tab: 'affiliate',
    },
    {
      name: 'affonso_id',
      title: 'Affonso ID',
      type: 'text',
      placeholder: 'xxx',
      tip: 'Affonso Program ID',
      group: 'affonso',
      tab: 'affiliate',
    },
    {
      name: 'affonso_cookie_duration',
      title: 'Affonso Cookie Duration',
      type: 'number',
      placeholder: '30',
      tip: 'Affonso Cookie Duration in days, default is 30 days',
      value: '30',
      group: 'affonso',
      tab: 'affiliate',
    },
    {
      name: 'promotekit_enabled',
      title: 'PromoteKit Enabled',
      type: 'switch',
      value: 'false',
      group: 'promotekit',
      tab: 'affiliate',
    },
    {
      name: 'promotekit_id',
      title: 'PromoteKit ID',
      type: 'text',
      placeholder: 'xxx',
      tip: 'PromoteKit Program ID',
      group: 'promotekit',
      tab: 'affiliate',
    },
    {
      name: 'crisp_enabled',
      title: 'Crisp Enabled',
      type: 'switch',
      value: 'false',
      group: 'crisp',
      tab: 'customer_service',
    },
    {
      name: 'crisp_website_id',
      title: 'Crisp Website ID',
      type: 'text',
      placeholder: 'xxx',
      group: 'crisp',
      tab: 'customer_service',
    },
    {
      name: 'tawk_enabled',
      title: 'Tawk Enabled',
      type: 'switch',
      value: 'false',
      group: 'tawk',
      tab: 'customer_service',
    },
    {
      name: 'tawk_property_id',
      title: 'Tawk Property ID',
      tip: 'Tawk Property ID is associated with your Tawk account',
      type: 'text',
      placeholder: 'xxx',
      group: 'tawk',
      tab: 'customer_service',
    },
    {
      name: 'tawk_widget_id',
      title: 'Tawk Widget ID',
      type: 'text',
      placeholder: 'xxx',
      group: 'tawk',
      tab: 'customer_service',
    },
  ];

  return settings;
}

export async function getSettings() {
  const locale = await getLocale();
  const names = await localizedTemplateNames(locale);
  return buildSettings().map((setting) => localizeSetting(setting, locale, names));
}

// SECURITY: this whitelist gates which DB-stored config keys are allowed to
// reach the browser via `getPublicConfigs()`. Only add keys that are safe to
// expose publicly (feature flags, public client IDs). NEVER add API keys,
// client secrets, signing secrets, or any credential here.
export const publicSettingNames = [
  'chat_models',
  'media_relay_enabled',
  'media_relay_image_models',
  'media_relay_video_models',
  'task_relay_enabled',
  'task_relay_video_models',
  'minimax_h3_reference_audio_enabled',
  ...referenceSettings().map((setting) => setting.name),
  ...MULTI_VIDEO_SETTING_NAMES,
  'debug_show_request_payload',
  'viral_show_model_selector',
  'fal_kling_reference_enabled',
  'fal_kling_reference_model',
  'fal_kling_reference_title',
  'fal_kling_reference_credits_per_second',
  'fal_kling_reference_keep_audio',
  'fal_wan_reference_enabled',
  'fal_wan_reference_model',
  'fal_wan_reference_title',
  'fal_wan_reference_allow_generated_audio',
  'fal_wan_reference_credits_per_second_480p',
  'fal_wan_reference_credits_per_second_720p',
  'fal_wan_reference_credits_per_second_1080p',
  'fal_kling_v4_enabled',
  'fal_kling_v4_model',
  'fal_kling_v4_title',
  'fal_kling_v4_reference_credits_per_second_720p',
  'fal_kling_v4_reference_credits_per_second_1080p',
  'fal_happy_wan_enabled',
  'fal_happy_wan_model',
  'fal_happy_wan_title',
  'fal_happy_wan_reference_credits_per_second_720p',
  'fal_happy_wan_reference_credits_per_second_1080p',
  'baidu_wan_source',
  'baidu_kling_source',
  'baidu_seedance_enabled',
  'baidu_seedance_title',
  'email_auth_enabled',
  'email_verification_enabled',
  'google_auth_enabled',
  'google_one_tap_enabled',
  'google_client_id',
  'github_auth_enabled',
  'select_payment_enabled',
  'default_payment_provider',
  'pricing_credits_per_usd',
  ...CREDIT_PACK_PRODUCT_IDS.flatMap((id) => [
    planSettingName(id, 'amount'),
    planSettingName(id, 'credits'),
  ]),
  ...(['480p', '720p', '1080p'] as const).flatMap((resolution) => ([8, 12, 15, 30] as const).map((duration) => `video_cost_${resolution}_${duration}`)),
  'stripe_enabled',
  'creem_enabled',
  'paypal_enabled',
  'affonso_enabled',
  'promotekit_enabled',
  'crisp_enabled',
  'tawk_enabled',
];

export async function getAllSettingNames() {
  return buildSettings().map((setting) => setting.name);
}
