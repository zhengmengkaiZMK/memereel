import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createShareId,
  dailyShareSeries,
  decodeShareCookie,
  encodeShareCookie,
  firstTouchCookie,
  isShareId,
  normalizeChannel,
  percent,
  shareCopy,
  shareGrowth,
  sharePageUrl,
  summarizeShareEvents,
  templateFromFamily,
} from '../src/shared/lib/video-share';

test('share ids are short and unguessable-looking', () => {
  const id = createShareId();
  assert.equal(id.length, 12);
  assert.equal(isShareId(id), true);
  assert.equal(isShareId('0'), false);
  assert.notEqual(createShareId(), createShareId());
});

test('unknown channels become direct and copy uses the template name', () => {
  assert.equal(normalizeChannel('wa'), 'wa');
  assert.equal(normalizeChannel('nope'), 'direct');
  assert.equal(normalizeChannel(''), 'direct');
  assert.match(shareCopy('Pimpwalk Entrance'), /Pimpwalk Entrance/);
  assert.match(shareCopy('Pimpwalk Entrance'), /MemeReel/);
  assert.doesNotMatch(shareCopy('meme'), /meme video/i);
  assert.equal(sharePageUrl('https://www.memereel.io', 'abcdefghij23', 'wa'), 'https://www.memereel.io/v/abcdefghij23?s=wa');
  assert.equal(sharePageUrl('https://www.memereel.io', 'abcdefghij23').includes('?'), false);
});

test('known template families map to the same generator page', () => {
  const template = templateFromFamily('pimpwalk_entrance');
  assert.equal(template?.id, 'pimpwalk-entrance');
  assert.equal(template?.path, '/templates/pimpwalk-entrance-ai-template');
  assert.equal(templateFromFamily('not_a_template'), null);
});

test('the first share source is kept for 30 days', () => {
  const now = Date.parse('2026-12-09T00:00:00Z');
  const first = { visitorId: 'abc123xyz789', shareId: 'abcdefghij23', channel: 'wa' as const, seenAt: now };
  const later = { visitorId: 'zzz123xyz789', shareId: 'zzzzzzzzzz23', channel: 'x' as const, seenAt: now + 1000 };
  const cookie = encodeShareCookie(first);
  assert.deepEqual(decodeShareCookie(cookie, now + 1000), first);
  assert.equal(firstTouchCookie(cookie, later, now + 1000).shareId, first.shareId);
  assert.equal(decodeShareCookie(cookie, now + 31 * 24 * 60 * 60 * 1000), null);
  assert.equal(decodeShareCookie('junk'), null);
});

test('channel stats dedupe visitors and keep page views', () => {
  const events = [
    { event: 'share_click', channel: 'wa', visitorId: '', userId: 'u1', shareId: 's1', templateId: 'pimpwalk-entrance', createdAt: 1, credits: 0, amount: 0, page: 'result' },
    { event: 'share_page_view', channel: 'wa', visitorId: 'v1', userId: '', shareId: 's1', templateId: 'pimpwalk-entrance', createdAt: 2, credits: 0, amount: 0, page: 'share' },
    { event: 'share_page_view', channel: 'wa', visitorId: 'v1', userId: '', shareId: 's1', templateId: 'pimpwalk-entrance', createdAt: 3, credits: 0, amount: 0, page: 'share' },
    { event: 'share_cta_click', channel: 'junk', visitorId: 'v1', userId: '', shareId: 's1', templateId: 'pimpwalk-entrance', createdAt: 4, credits: 0, amount: 0, page: 'share' },
    { event: 'generate_from_share', channel: 'wa', visitorId: 'v1', userId: 'u2', shareId: 's1', templateId: 'pimpwalk-entrance', createdAt: 5, credits: 15, amount: 0, page: 'generate' },
  ];
  const summary = summarizeShareEvents(events);
  const wa = summary.rows.find((row) => row.channel === 'wa');
  const direct = summary.rows.find((row) => row.channel === 'direct');
  assert.equal(wa?.clicks, 1);
  assert.equal(wa?.views, 2);
  assert.equal(wa?.visitors, 1);
  assert.equal(direct?.ctas, 1);
  assert.equal(summary.total.generates, 1);
  assert.equal(percent(wa?.viewToCta ?? null), '0%');
  const growth = shareGrowth(events, 4);
  assert.equal(growth.shareRate, 0.25);
  assert.equal(growth.kFactor, 1);
  assert.equal(dailyShareSeries(events).length, 1);
});
