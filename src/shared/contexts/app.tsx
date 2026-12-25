'use client';

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';

import { getAuthClient } from '@/core/auth/client';
import { envConfigs } from '@/config';
import { User, type UserCredits } from '@/shared/models/user';

/**
 * Whether the site settings have reached the browser yet.
 *
 * `idle` = nobody has asked, `loading` = the request is in flight, `ready` = the
 * server answered, `error` = it failed, timed out, or returned a non-zero code.
 * Consumers that compute a price from `configs` must tell `error` apart from
 * `loading`: before the settings arrive the fallback values produce a price no
 * user is ever charged, and an infinite "loading" spinner is not an answer.
 */
export type ConfigsStatus = 'idle' | 'loading' | 'ready' | 'error';

type SignModalMode = 'sign-in' | 'sign-up';

export interface ContextValue {
  user: User | null;
  setUser: (user: User | null) => void;
  isCheckSign: boolean;
  setIsCheckSign: (isCheckSign: boolean) => void;
  signModalMode: SignModalMode | null;
  setIsShowSignModal: (show: boolean, mode?: SignModalMode) => void;
  isShowPaymentModal: boolean;
  setIsShowPaymentModal: (show: boolean) => void;
  configs: Record<string, string>;
  configsStatus: ConfigsStatus;
  fetchConfigs: () => Promise<void>;
  fetchUserCredits: () => Promise<void>;
  fetchUserInfo: () => Promise<void>;
  showOneTap: (configs: Record<string, string>) => Promise<void>;
}

const AppContext = createContext({} as ContextValue);

export const useAppContext = () => useContext(AppContext);

export const AppContextProvider = ({ children }: { children: ReactNode }) => {
  const [configs, setConfigs] = useState<Record<string, string>>({});
  const [configsStatus, setConfigsStatus] = useState<ConfigsStatus>('idle');

  // sign user
  const [user, setUserState] = useState<User | null>(null);
  const userRef = useRef<User | null>(null);
  // Latest ledger read. The session user has no balance, so a later
  // setUser(session) must not be the number on screen.
  const latestCredits = useRef<UserCredits | null>(null);
  const creditRequestRef = useRef(0);
  const pathname = usePathname();

  // show sign modal
  const [signModalMode, setSignModalMode] = useState<SignModalMode | null>(null);
  const setIsShowSignModal = useCallback(
    (show: boolean, mode: SignModalMode = 'sign-in') => {
      setSignModalMode(show ? mode : null);
    },
    []
  );

  const setUser = useCallback((next: User | null) => {
    if (!next || (userRef.current && next.id !== userRef.current.id)) {
      creditRequestRef.current += 1;
      latestCredits.current = null;
    }
    if (next) setSignModalMode(null);
    userRef.current = next;
    setUserState(next);
  }, []);

  // is check sign (true during SSR and initial render to avoid hydration mismatch when auth is enabled)
  const [isCheckSign, setIsCheckSign] = useState(!!envConfigs.auth_secret);

  // show payment modal
  const [isShowPaymentModal, setIsShowPaymentModal] = useState(false);

  // Deduplicate concurrent calls (e.g. SignUser + TemplateGenerator mounting together)
  // and skip re-fetching if configs are already loaded.
  const configsInFlightRef = useRef<Promise<void> | null>(null);
  const configsLoadedRef = useRef(false);

  const fetchConfigs = useCallback(async () => {
    if (configsLoadedRef.current) return;
    if (configsInFlightRef.current) return configsInFlightRef.current;

    const task = (async () => {
      setConfigsStatus((s) => (s === 'ready' ? 'ready' : 'loading'));
      // A request that never settles must not leave callers in 'loading' forever:
      // give up after 10s and report it. Prices are shown from these settings.
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const resp = await fetch('/api/config/get-configs', {
          method: 'POST',
          signal: controller.signal,
        });
        if (!resp.ok) {
          throw new Error(`fetch failed with status: ${resp.status}`);
        }
        const { code, message, data } = await resp.json();
        if (code !== 0) {
          throw new Error(message);
        }

        configsLoadedRef.current = true;
        setConfigs(data ?? {});
        setConfigsStatus('ready');
      } catch (e) {
        // 'ready' wins over 'error': once real settings are in, a later failed
        // refresh must not blank out a price that is already correct.
        setConfigsStatus((s) => (s === 'ready' ? 'ready' : 'error'));
        if (process.env.NODE_ENV !== 'production') {
          console.log('fetch configs failed:', e);
        }
      } finally {
        clearTimeout(timer);
        configsInFlightRef.current = null;
      }
    })();

    configsInFlightRef.current = task;
    return task;
  }, []);

  const fetchUserCredits = useCallback(async () => {
    const requestId = ++creditRequestRef.current;
    try {
      const resp = await fetch('/api/user/get-user-credits', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
      });
      const payload = await resp.json().catch(() => null);
      if (requestId !== creditRequestRef.current) return;
      if (!resp.ok || !payload || payload.code !== 0 || !payload.data) return;

      const remaining = Number(payload.data.remainingCredits);
      const credits: UserCredits = {
        remainingCredits: Number.isFinite(remaining) ? remaining : 0,
        expiresAt: null,
        hdAllowed: payload.data.hdAllowed === true,
      };
      latestCredits.current = credits;
      setUserState((prev) => {
        if (!prev) return prev;
        if (
          prev.credits?.remainingCredits === credits.remainingCredits &&
          prev.credits?.hdAllowed === credits.hdAllowed
        ) {
          return prev;
        }
        const next = { ...prev, credits };
        userRef.current = next;
        return next;
      });
    } catch (e) {
      if (process.env.NODE_ENV !== 'production') {
        console.log('fetch user credits failed:', e);
      }
    }
  }, []);

  const fetchUserInfo = useCallback(async () => {
    const requestUserId = userRef.current?.id;
    const creditEpoch = creditRequestRef.current;
    try {
      const resp = await fetch('/api/user/get-user-info', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!resp.ok) {
        throw new Error(`fetch failed with status: ${resp.status}`);
      }
      const { code, message, data } = await resp.json();
      if (code !== 0) {
        throw new Error(message);
      }
      if (!userRef.current) return;
      if (requestUserId && userRef.current.id !== requestUserId) return;
      if (data?.id && userRef.current.id !== data.id) return;

      const reported = Number(data?.credits?.remainingCredits);
      const balanceReadWon =
        creditRequestRef.current !== creditEpoch && latestCredits.current;
      if (!balanceReadWon && Number.isFinite(reported)) {
        latestCredits.current = {
          remainingCredits: reported,
          expiresAt: null,
          hdAllowed: data.credits?.hdAllowed === true,
        };
      }
      const next = {
        ...data,
        credits: latestCredits.current ?? userRef.current.credits,
      };
      userRef.current = next;
      setUserState(next);
    } catch (e) {
      if (process.env.NODE_ENV !== 'production') {
        console.log('fetch user info failed:', e);
      }
    }
  }, []);

  const showOneTap = useCallback(async (configs: Record<string, string>) => {
    try {
      const authClient = getAuthClient(configs);
      await authClient.oneTap({
        callbackURL: '/',
        onPromptNotification: (notification: any) => {
          // Handle prompt dismissal silently
          // This callback is triggered when the prompt is dismissed or skipped
          if (process.env.NODE_ENV !== 'production') {
            console.log('One Tap prompt notification:', notification);
          }
        },
        // fetchOptions: {
        //   onSuccess: () => {
        //     router.push('/');
        //   },
        // },
      });
    } catch (error) {
      // Silently handle One Tap cancellation errors
      // These errors occur when users close the prompt or decline to sign in
      // Common errors: FedCM NetworkError, AbortError, etc.
    }
  }, []);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Session snapshots have no balance. If one is written over a user we already
  // priced, put the ledger read back.
  useEffect(() => {
    const latest = latestCredits.current;
    if (!user || !latest) return;
    if (
      user.credits?.remainingCredits === latest.remainingCredits &&
      user.credits?.hdAllowed === latest.hdAllowed
    ) {
      return;
    }
    if (user.credits) return;
    setUserState((prev) => {
      if (!prev || prev.credits) return prev;
      const next = { ...prev, credits: latest };
      userRef.current = next;
      return next;
    });
  }, [user]);

  // Reload, client navigation, and a purchase return all keep the same login.
  // The balance still has to be read again; it is not stored on the session.
  useEffect(() => {
    if (!user?.id) return;
    void fetchUserCredits();
    // Purchases land on these pages. The grant can arrive with the redirect
    // or a moment later on the webhook, so read the ledger again shortly after.
    const waitingForPayment =
      pathname.includes('/settings/payments') ||
      pathname.includes('/settings/billing');
    if (!waitingForPayment) return;
    const timer = window.setTimeout(() => void fetchUserCredits(), 3000);
    return () => window.clearTimeout(timer);
  }, [pathname, user?.id, fetchUserCredits]);

  useEffect(() => {
    const refreshIfSignedIn = () => {
      if (!userRef.current?.id) return;
      if (document.visibilityState === 'hidden') return;
      void fetchUserCredits();
    };
    const onPageShow = () => {
      if (!userRef.current?.id) return;
      void fetchUserCredits();
    };
    window.addEventListener('focus', refreshIfSignedIn);
    document.addEventListener('visibilitychange', refreshIfSignedIn);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      window.removeEventListener('focus', refreshIfSignedIn);
      document.removeEventListener('visibilitychange', refreshIfSignedIn);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [fetchUserCredits]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paid =
      params.get('checkout') === 'success' ||
      params.get('payment') === 'success' ||
      params.get('paid') === '1' ||
      params.has('order_id');
    if (!paid) return;
    void fetchUserCredits();
    const timers = [1500, 4000].map((ms) =>
      window.setTimeout(() => void fetchUserCredits(), ms)
    );
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [fetchUserCredits]);

  const value = useMemo(
    () => ({
      user,
      setUser,
      isCheckSign,
      setIsCheckSign,
      signModalMode,
      setIsShowSignModal,
      isShowPaymentModal,
      setIsShowPaymentModal,
      configs,
      configsStatus,
      fetchConfigs,
      fetchUserCredits,
      fetchUserInfo,
      showOneTap,
    }),
    [
      user,
      isCheckSign,
      signModalMode,
      setIsShowSignModal,
      isShowPaymentModal,
      configs,
      configsStatus,
      fetchConfigs,
      fetchUserCredits,
      fetchUserInfo,
      showOneTap,
      setUser,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
