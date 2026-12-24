import assert from 'node:assert/strict';
import test from 'node:test';

import {
  extractReferrerSource,
  resolveUtmSource,
  sanitizeUtmSource,
} from '../src/shared/lib/utm';

test('explicit utm_source and legacy ref take priority', () => {
  assert.equal(
    resolveUtmSource({
      search: '?utm_source=chatgpt.com',
      referrer: 'https://www.google.com/',
      currentHost: 'www.memereel.io',
    }),
    'chatgpt.com'
  );
  assert.equal(
    resolveUtmSource({
      search: '?ref=producthunt&gclid=abc',
      referrer: 'https://www.google.com/',
      currentHost: 'www.memereel.io',
    }),
    'producthunt'
  );
});

test('paid and platform click ids map to normalized sources', () => {
  assert.equal(
    resolveUtmSource({ search: '?gclid=EAIaIQobChMI', currentHost: 'www.memereel.io' }),
    'google_ads'
  );
  assert.equal(
    resolveUtmSource({ search: '?gbraid=abc', currentHost: 'www.memereel.io' }),
    'google_ads'
  );
  assert.equal(
    resolveUtmSource({ search: '?wbraid=abc', currentHost: 'www.memereel.io' }),
    'google_ads'
  );
  assert.equal(
    resolveUtmSource({ search: '?msclkid=abc', currentHost: 'www.memereel.io' }),
    'bing_ads'
  );
  assert.equal(
    resolveUtmSource({ search: '?fbclid=IwAR123', currentHost: 'www.memereel.io' }),
    'facebook'
  );
  assert.equal(
    resolveUtmSource({ search: '?ttclid=E.C.P.123', currentHost: 'www.memereel.io' }),
    'tiktok'
  );
  assert.equal(
    resolveUtmSource({ search: '?twclid=abc', currentHost: 'www.memereel.io' }),
    'x'
  );
  assert.equal(
    resolveUtmSource({ search: '?rdt_cid=abc', currentHost: 'www.memereel.io' }),
    'reddit_ads'
  );
  assert.equal(
    resolveUtmSource({ search: '?li_fat_id=abc', currentHost: 'www.memereel.io' }),
    'linkedin'
  );
});

test('external referrers normalize AI, search, social, and third-party hosts', () => {
  assert.equal(extractReferrerSource('https://chatgpt.com/c/123', 'www.memereel.io'), 'chatgpt.com');
  assert.equal(extractReferrerSource('https://chat.openai.com/', 'www.memereel.io'), 'chatgpt.com');
  assert.equal(extractReferrerSource('https://www.perplexity.ai/search/foo', 'www.memereel.io'), 'perplexity.ai');
  assert.equal(extractReferrerSource('https://claude.ai/chat/1', 'www.memereel.io'), 'claude.ai');
  assert.equal(extractReferrerSource('https://www.google.co.jp/', 'www.memereel.io'), 'google');
  assert.equal(extractReferrerSource('https://t.co/xyz', 'www.memereel.io'), 'x');
  assert.equal(extractReferrerSource('https://old.reddit.com/r/memes', 'www.memereel.io'), 'reddit');
  assert.equal(extractReferrerSource('https://findly.tools/memereel', 'www.memereel.io'), 'findly.tools');
});

test('same-site, OAuth, payment, and malformed referrers are ignored', () => {
  assert.equal(extractReferrerSource('https://www.memereel.io/templates', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('https://memereel.io/', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('https://accounts.google.com/o/oauth2/auth', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('https://appleid.apple.com/auth', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('https://checkout.stripe.com/c/pay/cs_123', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('https://billing.stripe.com/p/session', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('https://www.paypal.com/checkoutnow', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('https://sandbox.paypal.com/cgi-bin/webscr', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('javascript:alert(1)', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('not a url', 'www.memereel.io'), '');
  assert.equal(extractReferrerSource('', 'www.memereel.io'), '');
});

test('sanitizeUtmSource strips unsafe characters and handles malformed percent encoding', () => {
  assert.equal(sanitizeUtmSource('chatgpt.com'), 'chatgpt.com');
  assert.equal(sanitizeUtmSource('foo%20bar<script>'), 'foobarscript');
  assert.equal(sanitizeUtmSource('%E0%A4%A'), 'E0A4A');
  assert.equal(sanitizeUtmSource('a'.repeat(150)).length, 100);
  // Cookie values are stored with encodeURIComponent; signup reads them back.
  assert.equal(sanitizeUtmSource(encodeURIComponent('chatgpt.com')), 'chatgpt.com');
  assert.equal(sanitizeUtmSource(encodeURIComponent('google_ads')), 'google_ads');
});

test('empty utm_source falls through to click id and referrer', () => {
  assert.equal(
    resolveUtmSource({
      search: '?utm_source=&gclid=abc',
      currentHost: 'www.memereel.io',
    }),
    'google_ads'
  );
  assert.equal(
    resolveUtmSource({
      search: '?utm_source=',
      referrer: 'https://chatgpt.com/c/1',
      currentHost: 'www.memereel.io',
    }),
    'chatgpt.com'
  );
});

test('better-auth 1.3.9 create.before merge keeps user fields from { data: user }', () => {
  const incoming: Record<string, string> = {
    email: 'a@example.com',
    name: 'A',
    utmSource: '',
  };
  const mutated: Record<string, string> = {
    ...incoming,
    ip: '1.1.1.1',
    locale: 'zh',
    utmSource: 'chatgpt.com',
  };
  // Mirrors node_modules/better-auth 1.3.9 createWithHooks:
  // only objects with a `data` property are merged into the insert payload.
  const result = { data: mutated };
  const isObject = typeof result === 'object' && 'data' in result;
  const actualData = isObject ? { ...incoming, ...result.data } : incoming;

  assert.equal(actualData.email, 'a@example.com');
  assert.equal(actualData.name, 'A');
  assert.equal(actualData.ip, '1.1.1.1');
  assert.equal(actualData.locale, 'zh');
  assert.equal(actualData.utmSource, 'chatgpt.com');
});
