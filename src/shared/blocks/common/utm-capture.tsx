'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

import { getCookie, setCookie } from '@/shared/lib/cookie';
import {
  resolveUtmSource,
  UTM_COOKIE_DAYS,
  UTM_COOKIE_NAME,
} from '@/shared/lib/utm';

const ENTRY_REFERRER_KEY = 'mr_entry_referrer';

function readEntryReferrer(): string {
  if (typeof window === 'undefined') return '';
  if (document.referrer) {
    try {
      const refHost = new URL(document.referrer).hostname.replace(/^www\./, '');
      const curHost = window.location.hostname.replace(/^www\./, '');
      if (refHost && refHost !== curHost) {
        return document.referrer;
      }
    } catch {
      // ignore invalid referrer
    }
  }
  try {
    return window.sessionStorage.getItem(ENTRY_REFERRER_KEY) || '';
  } catch {
    return '';
  }
}

/**
 * Capture first-touch acquisition source from landing URL params or external
 * referrer and persist in cookie so server-side signup saves it into `user.utm_source`.
 */
export function UtmCapture() {
  const pathname = usePathname();

  useEffect(() => {
    try {
      // First touch wins: don't overwrite if already captured.
      if (getCookie(UTM_COOKIE_NAME)) return;

      const source = resolveUtmSource({
        search: window.location.search,
        referrer: readEntryReferrer(),
        currentHost: window.location.hostname,
      });
      if (!source) return;

      // Store encoded to keep cookie safe.
      setCookie(UTM_COOKIE_NAME, encodeURIComponent(source), UTM_COOKIE_DAYS);
    } catch {
      // Attribution capture must never interfere with page rendering or flows.
    }
  }, [pathname]);

  return null;
}
