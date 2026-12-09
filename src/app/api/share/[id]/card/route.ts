import { findShareById } from '@/shared/models/video-share';
import { isShareId } from '@/shared/lib/video-share';

export const dynamic = 'force-dynamic';

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const share = isShareId(id) ? await findShareById(id) : null;
  const title = escapeXml(share?.enabled ? share.templateName || 'meme' : 'MemeReel');
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#101015"/>
  <rect x="48" y="48" width="1104" height="534" rx="28" fill="#191820" stroke="#d6ff4a" stroke-width="3"/>
  <text x="96" y="250" fill="#d6ff4a" font-family="Arial, sans-serif" font-size="42" font-weight="700">MemeReel</text>
  <text x="96" y="360" fill="#f6f5f2" font-family="Arial, sans-serif" font-size="64" font-weight="700">${title}</text>
  <text x="96" y="450" fill="#b9b6ae" font-family="Arial, sans-serif" font-size="32">Made with my own photo. Make your own version.</text>
</svg>`;
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
}
