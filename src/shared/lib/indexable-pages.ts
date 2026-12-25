import { locales } from '@/config/locale';

// Language support and editorial approval for search are separate. Keep the
// existing English/Chinese corpus indexed while long-form translations are reviewed.
const multilingualPages = new Set(['/', '/templates', '/pricing', '/trends']);

// Individually reviewed detail pages opened for all languages, matched by
// exact route path so promoting one page never affects its neighbours.
const multilingualPagePaths = new Set(['/templates/to-me-my-x-men-ai-template']);

// Pages opened for English only — every other language stays noindex until
// they are explicitly promoted. Matched by exact route path as well.
const englishOnlyPagePaths = new Set([
  '/templates/love-actually-dance-ai-template',
  '/blog/make-a-love-actually-dance-video',
  '/blog/why-the-love-actually-dance-trend-went-viral',
  '/templates/we-dont-dance-ai-template',
  '/blog/make-a-we-dont-dance-ai-video',
  '/blog/why-the-we-dont-dance-ai-trend-went-viral',
  '/templates/what-makes-you-beautiful-ai-template',
  '/blog/make-a-what-makes-you-beautiful-ai-video',
  '/blog/why-the-what-makes-you-beautiful-ai-trend-went-viral',
  '/templates/pimpwalk-entrance-ai-template',
  '/blog/make-a-pimpwalk-entrance-ai-video',
  '/blog/why-the-pimpwalk-entrance-ai-trend-went-viral',
]);

export function indexableLocales(path: string): string[] {
  if (multilingualPages.has(path) || multilingualPagePaths.has(path)) {
    return locales;
  }
  if (englishOnlyPagePaths.has(path)) {
    return ['en'];
  }
  return ['en', 'zh'];
}

// Routes with reviewed, complete English and Chinese public content.
export const bilingualIndexablePages = [
  '/',
  '/templates',
  '/trends',
  '/pricing',
  '/privacy-policy',
  '/terms-of-service',
  '/ai-video-generator',
  '/ai-image-generator',
  '/tools/gilla-pfp-maker',
  '/blog',
  '/docs',
  '/updates',
] as const;

export const indexableBlogArticles = [
  'plan-a-short-ai-scene',
  'make-a-shake-it-off-dance-video',
  'why-the-shake-it-off-dance-went-viral',
  'make-a-he-wanna-pay-full-price-video',
  'why-the-he-wanna-pay-full-price-went-viral',
  'make-a-to-me-my-x-men-video',
  'why-the-to-me-my-x-men-trend-went-viral',
  'make-an-elf-on-the-shelf-ai-video',
  'why-the-elf-on-the-shelf-ai-trend-went-viral',
  'make-a-chicken-banana-ai-video',
  'make-the-box-ai-video',
  'make-a-santa-gift-ai-video',
  'make-a-gta-6-intro-video',
  'why-the-gta-6-intro-trend-went-viral',
  'make-a-waterfall-bob-haircut-video',
  'why-the-waterfall-bob-haircut-trend-went-viral',
  'make-a-headbop-ai-video',
  'why-the-headbop-ai-trend-went-viral',
  'make-a-olivia-la-flaca-2-video',
  'why-the-olivia-la-flaca-2-trend-went-viral',
  'make-a-love-actually-dance-video',
  'why-the-love-actually-dance-trend-went-viral',
  'make-a-we-dont-dance-ai-video',
  'why-the-we-dont-dance-ai-trend-went-viral',
  'make-a-what-makes-you-beautiful-ai-video',
  'why-the-what-makes-you-beautiful-ai-trend-went-viral',
  'make-a-pimpwalk-entrance-ai-video',
  'why-the-pimpwalk-entrance-ai-trend-went-viral',
  'how-to-make-gilla-pfp',
  'why-gilla-pfp-maker-went-viral',
] as const;

export function isIndexableBlogArticle(slug: string) {
  return (indexableBlogArticles as readonly string[]).includes(slug);
}
