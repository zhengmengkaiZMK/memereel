export const SHARE_COOKIE = 'mr_share';

export function detectDevice(userAgent: string) {
  return /Mobi|Android|iPhone|iPad|iPod/i.test(userAgent) ? 'mobile' : 'desktop';
}

export function detectInAppBrowser(userAgent: string) {
  return /Instagram|TikTok|Snapchat|FBAN|FBAV|FB_IAB|Line\//i.test(userAgent);
}
