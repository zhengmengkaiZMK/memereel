import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { MarkdownContent } from '@/shared/blocks/common/markdown-content';
import { getMetadata } from '@/shared/lib/seo';
import { findPost, PostStatus, PostType } from '@/shared/models/post';

type Props = { params: Promise<{ slug: string; locale: string }> };

async function getPage({ slug, locale }: Awaited<Props['params']>) {
  setRequestLocale(locale);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) notFound();
  const page = await findPost({ slug, type: PostType.PAGE, status: PostStatus.PUBLISHED });
  if (!page) notFound();
  return page;
}

export async function generateMetadata({ params }: Props) {
  const data = await getPage(await params);
  return getMetadata({
    title: data.title || undefined,
    description: data.description || undefined,
    canonicalUrl: `/p/${data.slug}`,
    noIndex: true,
    follow: true,
  })({ params });
}

export default async function PublishedPage({ params }: Props) {
  const data = await getPage(await params);
  return (
    <main className="meme-wrap">
      <article className="mx-auto max-w-3xl">
        <header className="meme-intro"><h1>{data.title}</h1>{data.description && <p>{data.description}</p>}</header>
        {data.content && <MarkdownContent content={data.content} />}
      </article>
    </main>
  );
}
