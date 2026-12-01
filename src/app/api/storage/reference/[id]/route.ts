import { readPrivateReference } from '@/shared/services/private-uploads';

export const dynamic = 'force-dynamic';

async function response(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const object = await readPrivateReference(id, new URL(req.url).searchParams);
  const headers = new Headers({
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow, nosnippet',
    'Referrer-Policy': 'no-referrer',
  });
  if (!object) return new Response(null, { status: 404, headers });
  headers.set(
    'Content-Type',
    object.httpMetadata?.contentType || 'application/octet-stream'
  );
  return new Response(req.method === 'HEAD' ? null : object.body, { headers });
}

export { response as GET, response as HEAD };
