import { execFileSync } from 'node:child_process';

import {
  falVideoResponse,
  setFalVideoAcl,
} from '@/extensions/ai/fal-video-cdn';
import { falVideoFiles } from '@/shared/services/private-fal-videos';

async function anonymousStatus(url: string) {
  const response = await fetch(url, {
    method: 'HEAD',
    redirect: 'error',
    headers: { 'Cache-Control': 'no-cache' },
    signal: AbortSignal.timeout(8000),
  });
  return response.status;
}

function isDenied(status: number) {
  return status === 401 || status === 403 || status === 404;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== '--apply')) {
    throw new Error('Usage: tsx scripts/protect-fal-videos.ts [--apply]');
  }
  const apply = args.includes('--apply');
  const key = process.env.FAL_API_KEY?.trim();
  if (apply && !key) {
    throw new Error('Set FAL_API_KEY securely before applying changes.');
  }

  const sql =
    "SELECT id, task_info AS taskInfo, task_result AS taskResult FROM ai_task WHERE provider='fal' AND media_type='video' AND status='success' AND deleted_at IS NULL ORDER BY created_at";
  const raw = execFileSync(
    'node_modules/.bin/wrangler',
    ['d1', 'execute', 'memereel-db', '--remote', '--json', '--command', sql],
    {
      encoding: 'utf8',
      timeout: 45_000,
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    }
  );
  const [query] = JSON.parse(raw) as {
    success: boolean;
    results: {
      id: string;
      taskInfo: string | null;
      taskResult: string | null;
    }[];
  }[];
  if (!query?.success)
    throw new Error('Could not list successful fal video tasks.');

  const files = new Set<string>();
  let unresolved = 0;
  for (const task of query.results) {
    const urls = falVideoFiles(task);
    if (!urls.length) unresolved += 1;
    urls.forEach((url) => files.add(url));
  }
  console.log(
    `${query.results.length} successful tasks, ${files.size} fal CDN videos, ${unresolved} tasks without a supported delivery URL.`
  );

  let issues = unresolved;
  for (const [index, url] of Array.from(files).entries()) {
    try {
      const before = await anonymousStatus(url);
      if (!apply || !key) {
        console.log(`Video ${index + 1}: anonymous HTTP ${before}`);
        if (!isDenied(before)) issues += 1;
        continue;
      }

      // Confirm the configured account can retrieve the file before replacing its ACL.
      const source = new URL(url);
      const authenticated = await falVideoResponse(source, key, {
        method: 'HEAD',
      });
      if (!authenticated.ok)
        throw new Error(`authenticated read HTTP ${authenticated.status}`);
      if (!isDenied(before)) {
        const update = await setFalVideoAcl(source, key);
        if (!update.ok) throw new Error(`ACL update HTTP ${update.status}`);
        await update.body?.cancel();
      }

      const [anonymous, owner] = await Promise.all([
        anonymousStatus(url),
        falVideoResponse(source, key, { method: 'HEAD' }),
      ]);
      if (!isDenied(anonymous) || !owner.ok) {
        issues += 1;
      }
      console.log(
        `Video ${index + 1}: anonymous HTTP ${anonymous}, authenticated HTTP ${owner.status}`
      );
    } catch {
      issues += 1;
      console.error(`Video ${index + 1}: verification or update failed.`);
    }
  }
  if (issues) process.exitCode = 1;
}

main().catch(() => {
  console.error(
    'Fal video ACL check could not run. Check Wrangler access and, for --apply, FAL_API_KEY.'
  );
  process.exitCode = 1;
});
