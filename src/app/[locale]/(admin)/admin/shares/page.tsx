import { setRequestLocale } from 'next-intl/server';

import { PERMISSIONS, requirePermission } from '@/core/rbac';
import { Header, Main, MainHeader } from '@/shared/blocks/dashboard';
import { countSuccessfulVideoUsers, findShareById, listEventsForShare, listShareEvents } from '@/shared/models/video-share';
import {
  dailyShareSeries,
  percent,
  REPORT_CHANNELS,
  shareGrowth,
  summarizeShareEvents,
  templateShareRows,
  type ShareStatEvent,
} from '@/shared/lib/video-share';

export const dynamic = 'force-dynamic';

function dayStamp(date: Date) {
  return date.toISOString().slice(0, 10);
}

function rangeFrom(from?: string, to?: string) {
  const end = to && /^\d{4}-\d{2}-\d{2}$/.test(to) ? new Date(`${to}T23:59:59.999Z`) : new Date();
  const start = from && /^\d{4}-\d{2}-\d{2}$/.test(from)
    ? new Date(`${from}T00:00:00.000Z`)
    : new Date(end.getTime() - 6 * 24 * 60 * 60 * 1000);
  return { from: start, to: end };
}

export default async function ShareStatsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ from?: string; to?: string; channel?: string; q?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requirePermission({
    code: PERMISSIONS.AITASKS_READ,
    redirectUrl: '/admin/no-permission',
    locale,
  });
  const query = await searchParams;
  const range = rangeFrom(query.from, query.to);
  const zh = locale === 'zh';
  const events = await listShareEvents(range.from, range.to);
  const summary = summarizeShareEvents(events);
  const growth = shareGrowth(events, await countSuccessfulVideoUsers(range.from, range.to));
  const days = dailyShareSeries(query.channel ? events.filter((event: ShareStatEvent) => event.channel === query.channel) : events);
  const templates = templateShareRows(events);
  const maxBar = Math.max(1, ...days.map((day) => Math.max(day.clicks, day.visitors, day.ctas)));
  const focus = query.q && /^[a-z2-9]{10,12}$/.test(query.q) ? await listEventsForShare(query.q) : [];
  const focusShare = query.q ? await findShareById(query.q) : null;
  const exportHref = `/api/admin/share-stats?from=${dayStamp(range.from)}&to=${dayStamp(range.to)}`;

  return (
    <>
      <Header crumbs={[{ title: zh ? '后台' : 'Admin', url: '/admin' }, { title: zh ? '分享数据' : 'Share stats', is_active: true }]} />
      <Main>
        <MainHeader title={zh ? '分享数据' : 'Share stats'} />
        <form className="meme-share-admin-filters" action="" method="get">
          <label>{zh ? '开始' : 'From'} <input name="from" type="date" defaultValue={dayStamp(range.from)} /></label>
          <label>{zh ? '结束' : 'To'} <input name="to" type="date" defaultValue={dayStamp(range.to)} /></label>
          <label>
            {zh ? '趋势渠道' : 'Trend channel'}
            <select name="channel" defaultValue={query.channel || ''}>
              <option value="">{zh ? '全部' : 'All'}</option>
              {REPORT_CHANNELS.map((channel) => <option key={channel} value={channel}>{channel}</option>)}
            </select>
          </label>
          <label>{zh ? '分享 ID' : 'Share ID'} <input name="q" defaultValue={query.q || ''} /></label>
          <button type="submit">{zh ? '查看' : 'Apply'}</button>
          <a href={exportHref}>{zh ? '导出 CSV' : 'Export CSV'}</a>
        </form>
        <ul className="meme-share-admin-kpis">
          <li>{zh ? '分享率' : 'Share rate'} <b>{percent(growth.shareRate)}</b></li>
          <li>{zh ? '每条分享访客' : 'Visitors per share'} <b>{growth.visitorsPerShare == null ? '—' : growth.visitorsPerShare.toFixed(2)}</b></li>
          <li>{zh ? '访客转生成' : 'Visitor to generate'} <b>{percent(growth.visitorToGenerate)}</b></li>
          <li>{zh ? 'K 因子' : 'K-factor'} <b>{growth.kFactor == null ? '—' : growth.kFactor.toFixed(2)}</b></li>
        </ul>
        <div className="meme-share-admin-table-wrap">
          <table className="meme-share-admin-table">
            <thead>
              <tr>
                {(zh
                  ? ['渠道', '分享点击', '访问', '访客', '播放', '下载', 'Make my own', '注册', '生成', '购买', '访问→按钮', '按钮→生成']
                  : ['Channel', 'Clicks', 'Views', 'Visitors', 'Plays', 'Downloads', 'Make my own', 'Signups', 'Generates', 'Purchases', 'View to CTA', 'CTA to generate']
                ).map((label) => <th key={label}>{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {[...summary.rows, summary.total].map((row) => (
                <tr key={row.channel}>
                  <td>{row.channel}</td>
                  <td>{row.clicks}</td>
                  <td>{row.views}</td>
                  <td>{row.visitors}</td>
                  <td>{row.plays}</td>
                  <td>{row.downloads}</td>
                  <td>{row.ctas}</td>
                  <td>{row.signups}</td>
                  <td>{row.generates}</td>
                  <td>{row.purchases}</td>
                  <td>{percent(row.viewToCta)}</td>
                  <td>{percent(row.ctaToGenerate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h2>{zh ? '趋势' : 'Trend'}</h2>
        <div className="meme-share-admin-trend" aria-label={zh ? '按天趋势' : 'Daily trend'}>
          {days.map((day) => (
            <div key={day.day}>
              <span style={{ height: `${(day.clicks / maxBar) * 100}%` }} title={`${day.clicks} clicks`} />
              <span style={{ height: `${(day.visitors / maxBar) * 100}%` }} title={`${day.visitors} visitors`} />
              <span style={{ height: `${(day.ctas / maxBar) * 100}%` }} title={`${day.ctas} CTA`} />
              <small>{day.day.slice(5)}</small>
            </div>
          ))}
        </div>
        <h2>{zh ? '模板' : 'Templates'}</h2>
        <div className="meme-share-admin-table-wrap">
          <table className="meme-share-admin-table">
            <thead>
              <tr>
                <th>{zh ? '模板' : 'Template'}</th>
                <th>{zh ? '分享点击' : 'Clicks'}</th>
                <th>{zh ? '访客' : 'Visitors'}</th>
                <th>Make my own</th>
                <th>{zh ? '带来的生成' : 'Generates'}</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((row) => (
                <tr key={row.templateId}>
                  <td>{row.templateId}</td>
                  <td>{row.clicks}</td>
                  <td>{row.visitors}</td>
                  <td>{row.ctas}</td>
                  <td>{row.generates}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {query.q && (
          <>
            <h2>{query.q}</h2>
            <p>
              {focusShare
                ? `${focusShare.templateName || '—'} · ${focusShare.userId} · ${focusShare.enabled ? (zh ? '开放' : 'open') : (zh ? '已关闭' : 'closed')}`
                : (zh ? '没有这条分享。' : 'No share with that id.')}
            </p>
            {focus.length > 0 && <p>{zh ? '事件' : 'Events'}: {focus.length}</p>}
          </>
        )}
      </Main>
    </>
  );
}
