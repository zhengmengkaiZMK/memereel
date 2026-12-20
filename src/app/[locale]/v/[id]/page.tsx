import { getTranslations } from 'next-intl/server';
import { Link } from '@/core/i18n/navigation';
import type { Metadata } from 'next';

import { CANONICAL_SITE_ORIGIN } from '@/config/site-url';
import { findAITaskById } from '@/shared/models/ai_task';
import { findShareById } from '@/shared/models/video-share';
import { ShareVideoPage } from '@/shared/blocks/share/share-view';
import { BrandMark } from '@/shared/blocks/memereel/brand-mark';
import { shareIntro } from '@/shared/lib/share-browser';
import { isShareId, normalizeChannel, templateFromFamily } from '@/shared/lib/video-share';

export const dynamic = 'force-dynamic';

async function loadShare(id: string) {
  if (!isShareId(id)) return null;
  const share = await findShareById(id);
  if (!share?.enabled) return null;
  const task = await findAITaskById(share.taskId);
  if (!task || task.deletedAt || task.status !== 'success' || task.mediaType !== 'video') return null;
  return share;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const share = await loadShare(id);
  const intro = shareIntro(share?.templateName || '');
  const origin = CANONICAL_SITE_ORIGIN;
  const pageUrl = `${origin}/v/${id}`;
  // JPEG, not WebP. WhatsApp, iMessage and X drop WebP covers, and they also
  // skip the picture when og:video points at a file they cannot preview.
  const image = share?.templateId
    ? `${origin}/media/templates/${share.templateId}-cover.jpg`
    : `${origin}/api/share/${id}/card`;
  const title = share ? `${intro.title} on MemeReel` : 'This video is no longer available.';
  const description = share ? intro.lead : 'This video is no longer available.';
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: share
      ? {
          title,
          description,
          url: pageUrl,
          type: 'website',
          images: [{ url: image, secureUrl: image, type: 'image/jpeg', alt: title }],
        }
      : undefined,
    twitter: share
      ? { card: 'summary_large_image', title, description, images: [{ url: image, alt: title }] }
      : undefined,
  };
}

export default async function PublicSharePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ s?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const share = isShareId(id) ? await loadShare(id) : null;
  const channel = normalizeChannel(query.s);
  if (!share) {
    const t = await getTranslations('site.share');
    return (
      <main className="meme-share-page">
        <Link className="meme-brand meme-share-brand" href="/">
          <BrandMark className="meme-brand-mark" />
          <span>Meme<span className="meme-brand-accent">Reel</span></span>
        </Link>
        <h1>{t('unavailable')}</h1>
        <Link className="meme-share-cta" href="/templates">{t('create')}</Link>
      </main>
    );
  }
  const template = templateFromFamily(share.templateId.replaceAll('-', '_'));
  return (
    <ShareVideoPage
      shareId={share.id}
      channel={channel}
      templateName={share.templateName || 'meme'}
      templatePath={template?.path || '/templates'}
      aspectRatio={share.aspectRatio}
    />
  );
}
