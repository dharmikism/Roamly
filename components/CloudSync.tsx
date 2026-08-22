'use client';

import { useEffect } from 'react';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { initialiseCloudState, pushCloudState } from '@/lib/supabase/sync';
import { CloudStateSnapshot, useRoamly } from '@/lib/store';

function currentSnapshot(): CloudStateSnapshot {
  const state = useRoamly.getState();
  return {
    trips: state.trips,
    saved: state.saved,
    accessibilityMode: state.accessibilityMode,
    accessNeeds: state.accessNeeds,
    updatedAt: state.updatedAt,
  };
}

export default function CloudSync() {
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    let active = true;
    let pushTimer: ReturnType<typeof setTimeout> | null = null;
    let unsubscribeStore: (() => void) | null = null;
    let activeUserId: string | null = null;

    const stopSync = () => {
      if (pushTimer) clearTimeout(pushTimer);
      pushTimer = null;
      unsubscribeStore?.();
      unsubscribeStore = null;
      activeUserId = null;
    };

    const start = async (userId: string) => {
      if (activeUserId === userId) return;
      stopSync();
      activeUserId = userId;
      try {
        const remote = await initialiseCloudState(currentSnapshot());
        if (!active || activeUserId !== userId) return;
        if (remote) useRoamly.getState().replaceCloudState(remote);

        unsubscribeStore = useRoamly.subscribe((state, previous) => {
          if (state.updatedAt === previous.updatedAt) return;
          if (pushTimer) clearTimeout(pushTimer);
          pushTimer = setTimeout(() => {
            void pushCloudState(currentSnapshot()).catch((error) =>
              console.warn('Roamly cloud sync failed:', error),
            );
          }, 800);
        });
      } catch (error) {
        if (activeUserId === userId) activeUserId = null;
        console.warn('Roamly cloud connection failed; using the device database:', error);
      }
    };

    const startForCurrentSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (data.session?.user.id) await start(data.session.user.id);
      else stopSync();
    };

    if (useRoamly.persist.hasHydrated()) void startForCurrentSession();
    const stopHydrationListener = useRoamly.persist.onFinishHydration(() => void startForCurrentSession());
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => {
        if (!active) return;
        if (session?.user.id) void start(session.user.id);
        else stopSync();
      }, 0);
    });

    return () => {
      active = false;
      stopSync();
      stopHydrationListener();
      authListener.subscription.unsubscribe();
    };
  }, []);

  return null;
}
