/**
 * JSON-LD for the Gilla PFP Maker tool page.
 *
 * The page carries four schema types so Google and AI answer engines can read
 * who made the tool, what it does, how to use it and which questions it answers:
 * SoftwareApplication (free offer), HowTo, FAQPage and BreadcrumbList.
 */

import { envConfigs } from '@/config';

import { GILLA_PAGE, GILLA_TOOL_PATH, GILLA_COUNTS, type GillaLang } from './content';

const ORIGIN = envConfigs.app_url.replace(/\/+$/, '');

const PAGE_URL = `${ORIGIN}${GILLA_TOOL_PATH}`;

const PAGE_IMAGE = `${ORIGIN}/media/tools/gilla-pfp-maker/og.png`;

const DATE_PUBLISHED = '2026-12-20';

export function gillaJsonLd(lang: GillaLang) {
  const copy = GILLA_PAGE[lang];
  const inLanguage = lang;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${ORIGIN}/#organization`,
        name: 'MemeReel',
        url: `${ORIGIN}/`,
        logo: `${ORIGIN}/logo.svg`,
      },
      {
        '@type': 'WebPage',
        '@id': `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: copy.metaTitle,
        description: copy.metaDescription,
        inLanguage,
        isPartOf: { '@id': `${ORIGIN}/#website` },
        about: { '@id': `${PAGE_URL}#software` },
        primaryImageOfPage: PAGE_IMAGE,
        datePublished: DATE_PUBLISHED,
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${PAGE_URL}#software`,
        name: 'Gilla PFP Maker',
        alternateName: lang === 'zh' ? 'Gilla 头像制作工具' : 'Gilla Profile Picture Maker',
        applicationCategory: 'DesignApplication',
        applicationSubCategory: 'Avatar Maker',
        operatingSystem: 'Any (runs in a web browser)',
        url: PAGE_URL,
        image: PAGE_IMAGE,
        description: copy.metaDescription,
        inLanguage,
        isAccessibleForFree: true,
        browserRequirements: 'Requires a browser with HTML5 Canvas support.',
        featureList: copy.features.map((feature) => `${feature.title}: ${feature.p}`),
        publisher: { '@id': `${ORIGIN}/#organization` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      },
      {
        '@type': 'HowTo',
        '@id': `${PAGE_URL}#howto`,
        name: copy.howTitle,
        description: copy.howIntro,
        inLanguage,
        image: PAGE_IMAGE,
        totalTime: 'PT2M',
        tool: [{ '@type': 'HowToTool', name: 'Gilla PFP Maker' }],
        supply: [
          { '@type': 'HowToSupply', name: lang === 'zh' ? '一张 Gorilla Tag 毛色想法' : 'A Gorilla Tag fur color idea' },
        ],
        step: copy.steps.map((step, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          name: step.h,
          text: step.p,
          url: `${PAGE_URL}#how-to`,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${PAGE_URL}#faq`,
        inLanguage,
        mainEntity: copy.faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.more ? `${item.a} ${item.more}` : item.a,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: copy.crumbHome,
            item: `${ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: copy.crumbTools,
            item: `${ORIGIN}${GILLA_TOOL_PATH}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'Gilla PFP Maker',
          },
        ],
      },
      {
        '@type': 'Article',
        '@id': `${PAGE_URL}#color-codes`,
        headline: copy.codeTitle,
        description: copy.codeAnswer,
        inLanguage,
        author: { '@id': `${ORIGIN}/#organization` },
        about: {
          '@type': 'Thing',
          name: 'Gilla fur color codes',
        },
        mainEntityOfPage: `${PAGE_URL}#color-codes`,
      },
    ],
  };
}

/** Plain-text numbers used by the page body, kept here so copy stays in one place. */
export function gillaCapabilitySummary(lang: GillaLang): string {
  const counts = GILLA_COUNTS;
  if (lang === 'zh') {
    return `${counts.poses} 种姿势、${counts.fur} 种毛色预设、${counts.hats} 顶帽子、${counts.patterns} 种背景图案和 ${counts.lighting} 种灯光`;
  }
  return `${counts.poses} poses, ${counts.fur} fur presets, ${counts.hats} hats, ${counts.patterns} background patterns and ${counts.lighting} lighting modes`;
}
