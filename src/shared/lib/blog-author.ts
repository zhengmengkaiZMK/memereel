export const BLOG_AUTHOR = {
  name: 'MemeReel Editorial',
  role: 'Editorial team',
  roleZh: '编辑团队',
} as const;

export function resolveBlogAuthor(name?: string) {
  return { name: name || BLOG_AUTHOR.name, url: '', role: '' };
}

export function postIsoDate(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}
