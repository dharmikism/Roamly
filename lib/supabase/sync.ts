'use client';

import type { AccessNeed, Trip } from '@/lib/types';
import type { CloudStateSnapshot } from '@/lib/store';
import { getSupabaseClient } from './client';

type CloudRow = {
  state: unknown;
  client_updated_at: string;
};

function isSnapshot(value: unknown): value is CloudStateSnapshot {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<CloudStateSnapshot>;
  return (
    Array.isArray(candidate.trips) &&
    Array.isArray(candidate.saved) &&
    Array.isArray(candidate.accessNeeds) &&
    typeof candidate.accessibilityMode === 'boolean' &&
    typeof candidate.updatedAt === 'string'
  );
}

async function getUserId() {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  return sessionData.session?.user.id ?? null;
}

export async function pushCloudState(snapshot: CloudStateSnapshot) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  const userId = await getUserId();
  if (!userId) return;

  const { error } = await supabase.from('user_app_state').upsert(
    {
      user_id: userId,
      state: snapshot,
      client_updated_at: snapshot.updatedAt,
    },
    { onConflict: 'user_id' },
  );
  if (error) throw error;
}

export async function initialiseCloudState(local: CloudStateSnapshot) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const userId = await getUserId();
  if (!userId) return null;

  const { data, error } = await supabase
    .from('user_app_state')
    .select('state, client_updated_at')
    .eq('user_id', userId)
    .maybeSingle<CloudRow>();
  if (error) throw error;

  if (
    data &&
    isSnapshot(data.state) &&
    new Date(data.client_updated_at).getTime() > new Date(local.updatedAt).getTime()
  ) {
    return data.state;
  }

  await pushCloudState(local);
  return null;
}

// Keep these domain imports checked by TypeScript when the snapshot schema evolves.
export type CloudDomain = { trips: Trip[]; accessNeeds: AccessNeed[] };
