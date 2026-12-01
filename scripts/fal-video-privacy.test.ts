import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FalProvider } from '@/extensions/ai/fal';
import {
  falVideoResponse,
  falVideoSource,
  setFalVideoAcl,
} from '@/extensions/ai/fal-video-cdn';
import { AIMediaType } from '@/extensions/ai/types';
import { videoDownloadUrl } from '@/shared/lib/private-video-url';
import {
  falVideoFiles,
  falVideoTaskResponse,
} from '@/shared/services/private-fal-videos';

const cdn = 'https://v3b.fal.media/files/b/validation/example.mp4';

test('returns only MemeReel links for old and webhook fal tasks', async () => {
  const task = {
    id: 'fixture-a',
    status: 'success',
    mediaType: 'video',
    provider: 'fal',
    options: '{"image_input":["https://example.com/photo?sig=private"]}',
    taskInfo: JSON.stringify({
      videos: [{ videoUrl: cdn }],
      errorMessage: `See ${cdn}`,
    }),
    taskResult: null,
  };
  for (const row of [
    task,
    {
      ...task,
      taskInfo: null,
      taskResult: JSON.stringify({ video: { url: cdn } }),
    },
    {
      ...task,
      taskInfo: null,
      taskResult: JSON.stringify({ data: { output: [{ video_url: cdn }] } }),
    },
  ]) {
    assert.deepEqual(falVideoFiles(row), [cdn]);
    const response = falVideoTaskResponse(row);
    const body = await response.text();
    assert.match(response.headers.get('Cache-Control') ?? '', /no-store/);
    assert.ok(body.includes('/api/ai/fal-video/fixture-a/0'));
    assert.ok(!body.includes('fal.media'));
    assert.ok(!body.includes('sig='));
    assert.equal(JSON.parse(body).data.taskResult, null);
  }
  assert.equal(
    videoDownloadUrl('/api/ai/fal-video/fixture-a/0'),
    '/api/ai/fal-video/fixture-a/0'
  );
  assert.ok(videoDownloadUrl(cdn).startsWith('/api/proxy/file?url='));
});

test('rejects unexpected hosts and strips provider URL credentials', () => {
  assert.equal(falVideoSource(cdn + '?identity=private')?.href, cdn);
  for (const url of [
    'http://v3b.fal.media/files/test.mp4',
    'https://v3b.fal.media.example.com/files/test.mp4',
    'https://secret@v3b.fal.media/files/test.mp4',
    'https://v3b.fal.media/other/test.mp4',
  ])
    assert.equal(falVideoSource(url), null);
});

test('marks new videos private and uses a server-only token for streaming and old ACLs', async (t) => {
  const calls: { url: string; options: RequestInit }[] = [];
  t.mock.method(
    globalThis,
    'fetch',
    async (url: string | URL, options: RequestInit) => {
      calls.push({ url: String(url), options });
      if (String(url).startsWith('https://queue.fal.run/'))
        return Response.json({ request_id: 'mock' });
      if (String(url).includes('/auth/token'))
        return Response.json({ token: 'mock-owner-token' });
      if (String(url).includes('/files/acl')) return Response.json({});
      return new Response(new Uint8Array([1, 2, 3]), {
        status: 206,
        headers: { 'Content-Type': 'video/mp4' },
      });
    }
  );

  const provider = new FalProvider({ apiKey: 'mock-fal-key' });
  await provider.generate({
    params: {
      mediaType: AIMediaType.VIDEO,
      model: 'mock/video',
      prompt: 'test',
    },
  });
  await provider.generate({
    params: {
      mediaType: AIMediaType.IMAGE,
      model: 'mock/image',
      prompt: 'test',
    },
  });
  const lifecycle = 'X-Fal-Object-Lifecycle-Preference';
  assert.deepEqual(
    JSON.parse(new Headers(calls[0].options.headers).get(lifecycle) || '{}'),
    {
      initial_acl: { default: 'forbid', rules: [] },
    }
  );
  assert.equal(new Headers(calls[1].options.headers).get(lifecycle), null);

  const status = await falVideoResponse(
    new URL(cdn + '?identity=ignored'),
    'mock-fal-key',
    { range: 'bytes=0-2' }
  );
  assert.equal(status.status, 206);
  assert.equal(
    new Headers(calls[2].options.headers).get('Authorization'),
    'Key mock-fal-key'
  );
  assert.equal(
    new Headers(calls[3].options.headers).get('Authorization'),
    'Bearer mock-owner-token'
  );
  assert.equal(new Headers(calls[3].options.headers).get('Range'), 'bytes=0-2');
  assert.equal(calls[3].url, cdn);
  assert.equal(calls[3].options.redirect, 'error');

  await setFalVideoAcl(new URL(cdn), 'mock-fal-key');
  assert.equal(calls[4].options.method, 'PUT');
  assert.equal(new URL(calls[4].url).searchParams.get('url'), cdn);
  assert.deepEqual(JSON.parse(String(calls[4].options.body)), {
    default: 'forbid',
    rules: [],
  });
});
