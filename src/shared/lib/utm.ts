export const UTM_COOKIE_NAME = 'utm_source';
export const UTM_COOKIE_DAYS = 30;

const FIRST_PARTY_HOSTS = new Set([
  'memereel.io',
  'www.memereel.io',
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
]);

// Known click-id query params -> normalized acquisition source
const CLICK_ID_SOURCES: ReadonlyArray<readonly [string, string]> = [
  ['gclid', 'google_ads'],
  ['gbraid', 'google_ads'],
  ['wbraid', 'google_ads'],
  ['msclkid', 'bing_ads'],
  ['fbclid', 'facebook'],
  ['ttclid', 'tiktok'],
  ['twclid', 'x'],
  ['rdt_cid', 'reddit_ads'],
  ['li_fat_id', 'linkedin'],
];

// Normalize noisy/regional/shortened referrer hosts into readable channel labels.
const REFERRER_HOST_ALIASES: ReadonlyArray<readonly [RegExp, string]> = [
  [/^(?:chat\.openai\.com|chatgpt\.com)$/, 'chatgpt.com'],
  [/^(?:perplexity\.ai|labs\.perplexity\.ai)$/, 'perplexity.ai'],
  [/^claude\.ai$/, 'claude.ai'],
  [/^gemini\.google\.com$/, 'gemini.google.com'],
  [/^copilot\.microsoft\.com$/, 'copilot.microsoft.com'],
  [/^grok\.com$/, 'grok.com'],
  [/^(?:chat\.)?deepseek\.com$/, 'deepseek.com'],
  [/^kimi\.(?:moonshot\.cn|ai)$/, 'kimi.ai'],
  [/^(?:www\.|m\.|mobile\.|news\.|lens\.)?google\.[a-z.]+$/, 'google'],
  [/^(?:www\.|cn\.|m\.)?bing\.com$/, 'bing'],
  [/^(?:www\.|m\.)?duckduckgo\.com$/, 'duckduckgo'],
  [/^(?:search\.)?yahoo\.[a-z.]+$/, 'yahoo'],
  [/^(?:www\.|m\.)?baidu\.com$/, 'baidu'],
  [/^yandex\.[a-z.]+$/, 'yandex'],
  [/^(?:t\.co|x\.com|twitter\.com|mobile\.twitter\.com)$/, 'x'],
  [/^(?:l\.|lm\.|m\.|web\.)?facebook\.com$/, 'facebook'],
  [/^(?:l\.|m\.)?instagram\.com$/, 'instagram'],
  [/^(?:m\.|vm\.|vt\.)?tiktok\.com$/, 'tiktok'],
  [/^(?:m\.|music\.)?youtube\.com$|^youtu\.be$/, 'youtube'],
  [/^(?:old\.|new\.|out\.|m\.)?reddit\.com$/, 'reddit'],
  [/^(?:l\.)?threads\.(?:net|com)$/, 'threads'],
  [/^(?:www\.|m\.)?pinterest\.[a-z.]+$/, 'pinterest'],
  [/^(?:www\.|m\.)?linkedin\.com$|^lnkd\.in$/, 'linkedin'],
  [/^(?:www\.)?producthunt\.com$/, 'producthunt'],
  [/^news\.ycombinator\.com$/, 'hackernews'],
  [/^(?:l\.)?messenger\.com$/, 'messenger'],
  [/^(?:web\.)?whatsapp\.com$/, 'whatsapp'],
  [/^t\.me$/, 'telegram'],
  [/^(?:www\.)?discord\.(?:com|gg)$/, 'discord'],
];

// OAuth / payment / internal-bounce domains that should never be recorded as acquisition sources.
const IGNORED_REFERRER_HOSTS = new Set([
  'accounts.google.com',
  'appleid.apple.com',
  'checkout.stripe.com',
  'billing.stripe.com',
  'paypal.com',
  'www.paypal.com',
  'sandbox.paypal.com',
]);

export function sanitizeUtmSource(value: string): string {
  const decoded = (() => {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  })();

  return decoded
    .trim()
    .replace(/[^\w\-.:]/g, '') // allow a-zA-Z0-9_ - . :
    .slice(0, 100);
}

function isSameSiteHost(host: string, currentHost?: string): boolean {
  const normalized = host.toLowerCase().replace(/^www\./, '');
  if (FIRST_PARTY_HOSTS.has(host.toLowerCase()) || FIRST_PARTY_HOSTS.has(normalized)) {
    return true;
  }
  if (currentHost) {
    const cleanCurrent = currentHost.toLowerCase().replace(/^www\./, '');
    if (cleanCurrent && (normalized === cleanCurrent || normalized.endsWith(`.${cleanCurrent}`))) {
      return true;
    }
  }
  return false;
}

export function extractReferrerSource(
  referrer: string | null | undefined,
  currentHost?: string
): string {
  if (!referrer) return '';

  let parsed: URL;
  try {
    parsed = new URL(referrer);
  } catch {
    return '';
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return '';
  }

  const rawHost = parsed.hostname.toLowerCase();
  if (!rawHost || isSameSiteHost(rawHost, currentHost) || IGNORED_REFERRER_HOSTS.has(rawHost)) {
    return '';
  }

  const hostWithoutWww = rawHost.replace(/^www\./, '');

  for (const [pattern, label] of REFERRER_HOST_ALIASES) {
    if (pattern.test(rawHost) || pattern.test(hostWithoutWww)) {
      return sanitizeUtmSource(label);
    }
  }

  return sanitizeUtmSource(hostWithoutWww);
}

/**
 * Resolve acquisition source in priority order:
 * 1. Explicit URL attribution params (`utm_source`, legacy `ref`)
 * 2. Paid / platform click IDs (`gclid`, `fbclid`, `ttclid`, etc.)
 * 3. External HTTP referrer domain (e.g. `chatgpt.com`, `google`, `reddit`)
 */
export function resolveUtmSource({
  search,
  referrer,
  currentHost,
}: {
  search?: string | null;
  referrer?: string | null;
  currentHost?: string;
}): string {
  if (search) {
    const params = new URLSearchParams(search);

    const explicit = params.get('utm_source') || params.get('ref');
    if (explicit) {
      const sanitized = sanitizeUtmSource(explicit);
      if (sanitized) return sanitized;
    }

    for (const [param, source] of CLICK_ID_SOURCES) {
      if (params.get(param)) {
        return source;
      }
    }
  }

  return extractReferrerSource(referrer, currentHost);
}
