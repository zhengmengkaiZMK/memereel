'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

import { useAppContext } from '@/shared/contexts/app';
import { SHARE_COOKIE } from '@/shared/lib/share-browser';

function hasShareCookie() {
  return document.cookie.split(';').some((part) => part.trim().startsWith(`${SHARE_COOKIE}=`));
}

export function ShareAttribution() {
  const { user } = useAppContext();
  const params = useSearchParams();
  const userId = user?.id || '';
  const paid = params.get('checkout') === 'success' || params.get('payment') === 'success' || params.get('paid') === '1';

  useEffect(() => {
    if (!userId || !hasShareCookie()) return;
    const key = `mr_share_signup_${userId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    void fetch('/api/share/event', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'signup_from_share' }),
    });
  }, [userId]);

  useEffect(() => {
    if (!userId || !paid || !hasShareCookie()) return;
    const key = `mr_share_purchase_${userId}_${params.get('order_id') || 'latest'}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    void fetch('/api/share/event', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'purchase_from_share' }),
    });
  }, [userId, paid, params]);

  return null;
}
