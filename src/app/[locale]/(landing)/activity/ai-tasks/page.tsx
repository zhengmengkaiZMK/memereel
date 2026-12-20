import { getTranslations } from 'next-intl/server';

import { Video } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { AITaskStatus } from '@/extensions/ai';
import { AudioPlayer } from '@/shared/blocks/common';
import { AITasksAutoRefresh } from '@/shared/blocks/common/task-auto-refresh';
import { TaskMediaPreview } from '@/shared/blocks/common/task-media-preview';
import { Pagination } from '@/shared/blocks/common/pagination';
import { TableCard } from '@/shared/blocks/table';
import { Time } from '@/shared/blocks/table/time';
import { AITask, getAITasks, getAITasksCount } from '@/shared/models/ai_task';
import { getUserInfo } from '@/shared/models/user';
import { refreshPendingAITasks } from '@/shared/services/ai';
import { isFalVideoTask, privateFalVideoLinks } from '@/shared/services/private-fal-videos';
import { Button } from '@/shared/types/blocks/common';
import { type Table } from '@/shared/types/blocks/table';

function parseTaskData(value: string | null) {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

const GENERATING_STATUSES = [AITaskStatus.PENDING, AITaskStatus.PROCESSING];

/** Static (non-animated) tile shown in the result column while a video is
 *  still generating — the pulsing status badge carries the "live" signal. */
function GeneratingVideoPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="flex h-32 w-64 max-w-full items-center justify-center rounded-lg border border-zinc-200 bg-gradient-to-br from-zinc-100 via-zinc-50 to-amber-50 dark:border-zinc-700 dark:from-zinc-800 dark:via-zinc-800 dark:to-zinc-900"
    >
      <Video className="h-8 w-8 text-zinc-400 dark:text-zinc-600" />
    </div>
  );
}

/** Localized status badge: 生成中 / 已生成 / 生成失败 / 已取消. */
function StatusBadge({ status, t }: { status: string | null; t: (key: string) => string }) {
  const wrap = (label: string, className: string, pulse = false) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      )}
      {label}
    </span>
  );
  switch (status) {
    case AITaskStatus.PENDING:
    case AITaskStatus.PROCESSING:
      return wrap(t('list.status.generating'), 'bg-amber-100 text-amber-700', true);
    case AITaskStatus.SUCCESS:
      return wrap(t('list.status.completed'), 'bg-emerald-100 text-emerald-700');
    case AITaskStatus.FAILED:
      return wrap(t('list.status.failed'), 'bg-red-100 text-red-700');
    case AITaskStatus.CANCELED:
      return wrap(t('list.status.canceled'), 'bg-zinc-100 text-zinc-600');
    default:
      return <span>{status}</span>;
  }
}

function mediaUrls(value: unknown, type: 'image' | 'video', depth = 0): string[] {
  if (!value || depth > 5) return [];
  if (typeof value === 'string') {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? [url.href] : [];
    } catch {
      return [];
    }
  }
  if (Array.isArray(value)) return value.flatMap((entry) => mediaUrls(entry, type, depth + 1));
  if (typeof value !== 'object') return [];
  const result = value as Record<string, unknown>;
  // camelCase keys cover most providers; snake_case keys cover baidu responses
  // (e.g. wan output.video_url, seedance content.video_url)
  const keys = type === 'image'
    ? ['images', 'imageUrl', 'image_url', 'image', 'output', 'content', 'data', 'task_result', 'result', 'url', 'uri', 'src']
    : ['videos', 'videoUrl', 'video_url', 'video', 'output', 'content', 'data', 'task_result', 'result', 'url', 'uri', 'src'];
  for (const key of keys) {
    const urls = mediaUrls(result[key], type, depth + 1);
    if (urls.length) return [...new Set(urls)];
  }
  return [];
}

/** The "result" cell body, shared by the desktop table column and the mobile
 *  card list so both surfaces always render the same thing. */
function TaskResultMedia({ item, t }: { item: AITask; t: (key: string) => string }) {
  const parsedInfo = parseTaskData(item.taskInfo);
  if (item.mediaType === 'image' || item.mediaType === 'video') {
    const primary = mediaUrls(parsedInfo, item.mediaType);
    const urls = isFalVideoTask(item)
      ? privateFalVideoLinks(item)
      : [...new Set(primary.length ? primary : mediaUrls(parseTaskData(item.taskResult), item.mediaType))];
    if (urls.length) {
      return <TaskMediaPreview urls={urls} mediaType={item.mediaType} />;
    }
  }
  // generating videos have no media yet — show a static image tile
  // instead of an empty dash so the row height stays predictable
  if (item.mediaType === 'video' && GENERATING_STATUSES.includes(item.status as AITaskStatus)) {
    return <GeneratingVideoPlaceholder />;
  }
  if (parsedInfo) {
    const taskInfo = parsedInfo;
    if (taskInfo.errorMessage) {
      return (
        <div className="text-sm text-red-500">
          {t('list.status.failed')}: {taskInfo.errorMessage}
        </div>
      );
    } else if (taskInfo.songs && taskInfo.songs.length > 0) {
      const songs: any[] = taskInfo.songs.filter(
        (song: any) => song.audioUrl
      );
      if (songs.length > 0) {
        return (
          <div className="flex flex-col gap-2">
            {songs.map((song: any) => (
              <AudioPlayer
                key={song.id}
                src={song.audioUrl}
                title={song.title}
                className="w-full max-w-80"
              />
            ))}
          </div>
        );
      }
    }
  }
  return <span className="text-muted-foreground">-</span>;
}

/** Mobile layout: one bordered card per task. The six-column table cannot
 *  fit a phone screen without sideways scrolling, so below the md breakpoint
 *  the page renders this stacked list instead (see the md:hidden wrapper). */
function TaskCard({ item, t }: { item: AITask; t: (key: string) => string }) {
  const generating = GENERATING_STATUSES.includes(item.status as AITaskStatus);
  return (
    <div className="bg-card rounded-xl border p-4">
      <TaskResultMedia item={item} t={t} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={item.status} t={t} />
        <span className="text-muted-foreground text-xs">{t(`list.tabs.${item.mediaType}`)}</span>
        <span className="text-muted-foreground text-xs">·</span>
        <span className="text-muted-foreground text-xs">
          {item.costCredits} {t('fields.cost_credits')}
        </span>
      </div>
      <div className="text-muted-foreground mt-2 flex items-center justify-between gap-3 text-xs">
        <Time value={item.createdAt} />
        {generating && (
          <Link
            className="text-foreground hover:text-primary inline-flex items-center gap-1 text-xs font-medium"
            href={`/activity/ai-tasks/${item.id}/refresh`}
          >
            {t('list.buttons.refresh')}
          </Link>
        )}
      </div>
    </div>
  );
}

export default async function AiTasksPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: number; pageSize?: number; type?: string }>;
}) {
  const { page: pageNum, pageSize, type } = await searchParams;
  const page = pageNum || 1;
  // fixed page size: 5 rows keep the card height stable while scrolling
  // the wide table horizontally and paging through history
  const limit = pageSize || 5;

  const user = await getUserInfo();
  if (!user) {
    const [site, sign] = await Promise.all([getTranslations('site'), getTranslations('common.sign')]);
    return (
      <section className="meme-empty">
        <p>{site('signInHistory')}</p>
        <Link className="meme-button mt-4" href="/sign-in?callbackUrl=%2Factivity%2Fai-tasks">{sign('sign_in_title')}</Link>
      </section>
    );
  }

  const t = await getTranslations('activity.ai-tasks');

  // backfill results for tasks left pending/processing (e.g. user closed the page)
  await refreshPendingAITasks({ userId: user.id });

  const aiTasks = await getAITasks({
    userId: user.id,
    mediaType: type,
    page,
    limit,
  });

  const total = await getAITasksCount({
    userId: user.id,
    mediaType: type,
  });

  const table: Table = {
    title: t('list.title'),
    columns: [
      {
        name: 'result',
        title: t('fields.result'),
        className: 'min-w-[240px]',
        callback: (item: AITask) => <TaskResultMedia item={item} t={t} />,
      },
      {
        name: 'status',
        title: t('fields.status'),
        callback: (item: AITask) => <StatusBadge status={item.status} t={t} />,
      },
      { name: 'mediaType', title: t('fields.media_type'), callback: (item: AITask) => t(`list.tabs.${item.mediaType}`) },
      // provider / model deliberately omitted: users only need to know what was
      // generated and what it cost, not which upstream engine served the job
      { name: 'costCredits', title: t('fields.cost_credits'), type: 'label' },
      { name: 'createdAt', title: t('fields.created_at'), type: 'time' },
      {
        name: 'action',
        title: t('fields.action'),
        type: 'dropdown',
        callback: (item: AITask) => {
          const items: Button[] = [];

          if (GENERATING_STATUSES.includes(item.status as AITaskStatus)) {
            items.push({
              title: t('list.buttons.refresh'),
              url: `/activity/ai-tasks/${item.id}/refresh`,
              icon: 'RiRefreshLine',
            });
          }

          return items;
        },
      },
    ],
    data: aiTasks,
    emptyMessage: t('list.empty_message'),
    // fixed-height area: 5 preview-sized rows ≈ 1200px keeps every page (full,
    // last-partial or empty) at the same height. Desktop only — the mobile
    // card list sizes itself, so the floor would leave a blank stretch there.
    wrapperClassName: 'md:min-h-[1200px]',
    pagination: {
      total,
      page,
      limit,
    },
  };

  return (
    <div className="space-y-8">
      <AITasksAutoRefresh
        active={aiTasks.some((task) =>
          GENERATING_STATUSES.includes(task.status as AITaskStatus)
        )}
      />
      {/* Mobile: the six-column table would force sideways scrolling on a
          phone, so it only renders from md up; cards replace it below. */}
      <div className="md:hidden">
        {aiTasks.length > 0 ? (
          <div className="space-y-4">
            {aiTasks.map((task) => (
              <TaskCard key={task.id} item={task} t={t} />
            ))}
          </div>
        ) : (
          <div className="text-muted-foreground rounded-xl border border-dashed py-10 text-center text-sm">
            {t('list.empty_message')}
          </div>
        )}
        <div className="mt-6">
          <Pagination total={total} page={page} limit={limit} />
        </div>
      </div>
      <div className="hidden md:block">
        <TableCard title={t('list.title')} table={table} />
      </div>
    </div>
  );
}
