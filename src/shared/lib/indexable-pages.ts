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
] as const;

export function isIndexableBlogArticle(slug: string) {
  return (indexableBlogArticles as readonly string[]).includes(slug);
}
