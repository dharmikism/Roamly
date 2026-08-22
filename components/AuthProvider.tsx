'use client';

import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import type { User } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Cloud, LogIn } from 'lucide-react';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { pushCloudState } from '@/lib/supabase/sync';
import { useRoamly } from '@/lib/store';

const GUEST_CHOICE_KEY = 'roamly-auth-choice';
const MOBILE_CALLBACK = 'com.roamly.travel://auth/callback';

type AuthMode = 'loading' | 'signed-out' | 'guest' | 'google';

type AuthContextValue = {
  mode: AuthMode;
  user: User | null;
  busy: boolean;
  error: string;
  continueAsGuest: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function snapshot() {
  const state = useRoamly.getState();
  return {
    trips: state.trips,
    saved: state.saved,
    accessibilityMode: state.accessibilityMode,
    accessNeeds: state.accessNeeds,
    updatedAt: state.updatedAt,
  };
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<AuthMode>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setMode(localStorage.getItem(GUEST_CHOICE_KEY) === 'guest' ? 'guest' : 'signed-out');
      return;
    }

    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      setMode(
        sessionUser
          ? sessionUser.is_anonymous ? 'guest' : 'google'
          : localStorage.getItem(GUEST_CHOICE_KEY) === 'guest' ? 'guest' : 'signed-out',
      );
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        const nextMode = sessionUser.is_anonymous ? 'guest' : 'google';
        localStorage.setItem(GUEST_CHOICE_KEY, nextMode);
        setMode(nextMode);
      } else if (localStorage.getItem(GUEST_CHOICE_KEY) !== 'guest') {
        setMode('signed-out');
      }
    });

    let deepLinkListener: { remove: () => Promise<void> } | null = null;
    if (Capacitor.isNativePlatform()) {
      void App.addListener('appUrlOpen', async ({ url }) => {
        if (!url.startsWith(MOBILE_CALLBACK)) return;
        try {
          const callback = new URL(url);
          const oauthError = callback.searchParams.get('error_description');
          if (oauthError) throw new Error(oauthError);
          const code = callback.searchParams.get('code');
          if (!code) throw new Error('Google did not return an authorization code.');
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) throw exchangeError;
          localStorage.setItem(GUEST_CHOICE_KEY, 'google');
          setError('');
          await Browser.close().catch(() => undefined);
        } catch (callbackError) {
          setError(callbackError instanceof Error ? callbackError.message : 'Could not finish Google sign-in.');
        } finally {
          setBusy(false);
        }
      }).then((listener) => { deepLinkListener = listener; });
    }

    return () => {
      active = false;
      listener.subscription.unsubscribe();
      void deepLinkListener?.remove();
    };
  }, []);

  async function continueAsGuest() {
    setBusy(true);
    setError('');
    localStorage.setItem(GUEST_CHOICE_KEY, 'guest');
    setMode('guest');
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        const { error: guestError } = await supabase.auth.signInAnonymously();
        if (guestError) setError('Guest mode is local-only until Anonymous Sign-Ins is enabled.');
      }
    }
    setBusy(false);
  }

  async function signInWithGoogle() {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Add the Supabase URL and publishable key before using Google sign-in.');
      return;
    }
    setBusy(true);
    setError('');
    localStorage.setItem(GUEST_CHOICE_KEY, 'google');
    const native = Capacitor.isNativePlatform();
    const redirectTo = native ? MOBILE_CALLBACK : `${window.location.origin}/profile/`;
    const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: native,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (oauthError || !data.url) {
      setError(oauthError?.message ?? 'Could not start Google sign-in.');
      setBusy(false);
      return;
    }
    if (native) await Browser.open({ url: data.url, presentationStyle: 'popover' });
  }

  async function signOut() {
    setBusy(true);
    setError('');
    const supabase = getSupabaseClient();
    try {
      if (user) await pushCloudState(snapshot());
      if (supabase) await supabase.auth.signOut();
    } catch {
      // Signing out locally must still work when the network is unavailable.
    }
    localStorage.removeItem(GUEST_CHOICE_KEY);
    useRoamly.getState().resetLocalState();
    setUser(null);
    setMode('signed-out');
    setBusy(false);
  }

  const value = useMemo(
    () => ({ mode, user, busy, error, continueAsGuest, signInWithGoogle, signOut }),
    [mode, user, busy, error],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {mode === 'loading' && (
        <div className="fixed inset-0 z-[101] grid place-items-center bg-[#eef4f0]">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#176b4d]/20 border-t-[#176b4d]" />
        </div>
      )}
      {mode === 'signed-out' && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#eef4f0] p-5">
          <div className="mx-auto flex min-h-full max-w-[480px] items-center justify-center">
            <section className="w-full rounded-[32px] bg-white p-6 shadow-[0_24px_70px_rgba(15,56,41,.2)]">
              <img src="/logo.jpg" alt="Roamly" className="h-20 w-20 rounded-[22px] object-cover shadow-sm" />
              <div className="mt-6 text-xs font-black uppercase tracking-[.18em] text-[#176b4d]">Welcome to Roamly</div>
              <h1 className="mt-2 text-3xl font-black tracking-tight">Your trips, your way.</h1>
              <p className="mt-3 text-sm leading-6 muted">Sign in to back up trips across sessions, or continue as a guest and keep planning on this phone.</p>

              <button type="button" disabled={busy || !isSupabaseConfigured()} onClick={() => void signInWithGoogle()} className="mt-7 flex w-full items-center justify-center gap-3 rounded-2xl border border-[#dce4df] bg-white px-4 py-3.5 font-black shadow-sm disabled:opacity-50">
                <span className="text-xl font-black text-[#4285f4]" aria-hidden="true">G</span>
                Continue with Google
              </button>
              <button type="button" disabled={busy} onClick={() => void continueAsGuest()} className="secondary mt-3 flex w-full items-center justify-center gap-2">
                <LogIn size={18} aria-hidden="true" /> Continue as guest
              </button>

              {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff1e8] p-3 text-xs leading-5 text-[#8a4a18]">{error}</p>}
              <div className="mt-5 flex items-center gap-2 text-[10px] leading-4 muted">
                <Cloud size={14} className="shrink-0" aria-hidden="true" /> Guest data stays on this device unless anonymous cloud sync is enabled.
              </div>
            </section>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}
