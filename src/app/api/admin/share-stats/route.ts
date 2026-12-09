import { PERMISSIONS } from '@/core/rbac';
import { getSignUser } from '@/shared/models/user';
import { hasPermission } from '@/shared/services/rbac';
import { listShareEvents } from '@/shared/models/video-share';
import { summarizeShareEvents } from '@/shared/lib/video-share';

export const dynamic = 'force-dynamic';

function rangeFrom(from: string | null, to: string | null) {
  const end = to && /^\d{4}-\d{2}-\d{2}$/.test(to) ? new Date(`${to}T23:59:59.999Z`) : new Date();
  const start = from && /^\d{4}-\d{2}-\d{2}$/.test(from)
    ? new Date(`${from}T00:00:00.000Z`)
    : new Date(end.getTime() - 6 * 24 * 60 * 60 * 1000);
  return { from: start, to: end };
}

export async function GET(request: Request) {
  const user = await getSignUser();
  if (!user || !(await hasPermission(user.id, PERMISSIONS.AITASKS_READ))) {
    return new Response('Forbidden', { status: 403 });
  }
  const url = new URL(request.url);
  const range = rangeFrom(url.searchParams.get('from'), url.searchParams.get('to'));
  const summary = summarizeShareEvents(await listShareEvents(range.from, range.to));
  const header = ['channel', 'clicks', 'views', 'visitors', 'plays', 'downloads', 'ctas', 'signups', 'generates', 'purchases', 'view_to_cta', 'cta_to_generate'];
  const lines = [header.join(',')];
  for (const row of [...summary.rows, summary.total]) {
    lines.push([
      row.channel,
      row.clicks,
      row.views,
      row.visitors,
      row.plays,
      row.downloads,
      row.ctas,
      row.signups,
      row.generates,
      row.purchases,
      row.viewToCta ?? '',
      row.ctaToGenerate ?? '',
    ].join(','));
  }
  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="share-stats.csv"',
      'Cache-Control': 'private, no-store',
    },
  });
}
