export const SHARE_COOKIE = 'mr_share';

function namedTemplate(templateName: string) {
  const name = templateName.trim();
  return name && name.toLowerCase() !== 'meme' ? name : '';
}

export function shareIntro(templateName: string) {
  const name = namedTemplate(templateName);
  const title = name ? `I made a fun ${name} video` : 'I made a fun video';
  const lead = name
    ? `I made this ${name} video on MemeReel with my own photo. It turned out really fun — watch it, then make yours and send it to a friend.`
    : 'I made this video on MemeReel with my own photo. It turned out really fun — watch it, then make yours and send it to a friend.';
  const copy = `${title} on MemeReel 😂 Watch it, then make your own with your photo 👇`;
  return { title, lead, copy };
}

export function detectDevice(userAgent: string) {
  return /Mobi|Android|iPhone|iPad|iPod/i.test(userAgent) ? 'mobile' : 'desktop';
}

export function detectInAppBrowser(userAgent: string) {
  return /Instagram|TikTok|Snapchat|FBAN|FBAV|FB_IAB|Line\//i.test(userAgent);
}
