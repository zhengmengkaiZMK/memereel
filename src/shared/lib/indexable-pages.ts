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

export const indexableBlogArticles = ['plan-a-short-ai-scene'] as const;

export function isIndexableBlogArticle(slug: string) {
  return (indexableBlogArticles as readonly string[]).includes(slug);
}
