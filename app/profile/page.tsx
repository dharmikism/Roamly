'use client';

import Link from 'next/link';
import {
  Accessibility,
  BarChart3,
  ChevronRight,
  Globe2,
  Heart,
  LogOut,
  SlidersHorizontal,
  UserRound,
  WalletCards,
} from 'lucide-react';
import { useRoamly } from '@/lib/store';
import { accessNeedOptions } from '@/lib/accessibility';
import { daysBetween } from '@/lib/utils';
import { useAuth } from '@/components/AuthProvider';

export default function Profile() {
  const { mode, user, busy, error, signInWithGoogle, signOut } = useAuth();
  const trips = useRoamly((state) => state.trips);
  const accessibilityMode = useRoamly((state) => state.accessibilityMode);
  const accessNeeds = useRoamly((state) => state.accessNeeds);
  const activeTrips = trips.filter((trip) => trip.status !== 'cancelled');
  const days = activeTrips.reduce(
    (sum, trip) => sum + daysBetween(trip.startDate, trip.endDate),
    0,
  );
  const places = new Set(activeTrips.map((trip) => trip.destination)).size;
  const selectedNeedLabels = accessNeedOptions
    .filter((option) => accessNeeds.includes(option.id))
    .map((option) => option.shortLabel);
  const displayName = mode === 'google'
    ? user?.user_metadata?.full_name || user?.user_metadata?.name || 'Roamly Traveller'
    : 'Guest Traveller';
  const avatarUrl = mode === 'google' ? user?.user_metadata?.avatar_url : null;

  return (
    <div className="page fade-in">
      <div className="flex items-center gap-4">
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="h-20 w-20 rounded-[26px] object-cover" />
        ) : (
          <div className="w-20 h-20 rounded-[26px] brand-grad text-white grid place-items-center text-3xl font-black">
            {mode === 'guest' ? <UserRound size={31} /> : 'R'}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-black">{displayName}</h1>
          <p className="text-sm muted">{mode === 'google' ? user?.email : 'Local guest account'}</p>
        </div>
      </div>

      <section className="card mt-5 p-4" aria-label="Account controls">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-black">
              {mode === 'google' ? 'Google account connected' : 'Continue your account'}
            </div>
            <p className="mt-1 text-[11px] leading-4 muted">
              {mode === 'google'
                ? 'Trips can sync to your protected cloud account.'
                : 'Sign in with Google to keep this guest’s trips with your account.'}
            </p>
          </div>
          {mode === 'google' ? (
            <button type="button" disabled={busy} onClick={() => void signOut()} className="secondary flex shrink-0 items-center gap-2 text-xs">
              <LogOut size={15} /> Log out
            </button>
          ) : (
            <button type="button" disabled={busy} onClick={() => void signInWithGoogle()} className="secondary shrink-0 text-xs">
              Sign in
            </button>
          )}
        </div>
        {error && <p className="mt-3 rounded-xl bg-[#fff1e8] p-2 text-[11px] text-[#8a4a18]">{error}</p>}
      </section>

      <div className="grid grid-cols-3 gap-2 mt-6">
        <div className="soft-card p-3 text-center">
          <div className="text-xl font-black">{activeTrips.length}</div>
          <div className="text-[10px] muted">Trips</div>
        </div>
        <div className="soft-card p-3 text-center">
          <div className="text-xl font-black">{days}</div>
          <div className="text-[10px] muted">Travel days</div>
        </div>
        <div className="soft-card p-3 text-center">
          <div className="text-xl font-black">{places}</div>
          <div className="text-[10px] muted">Places</div>
        </div>
      </div>

      <Link
        href="/accessibility"
        aria-label={`Accessibility Mode is ${accessibilityMode ? 'on' : 'off'}. Open preferences.`}
        className="mt-6 rounded-[24px] bg-[#163d30] text-white p-5 flex items-center gap-4 shadow-[0_12px_30px_rgba(18,76,53,.18)]"
      >
        <span className="w-12 h-12 rounded-2xl bg-white/12 text-[#c8e7d4] grid place-items-center shrink-0">
          <Accessibility size={25} aria-hidden="true" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="flex items-center gap-2">
            <span className="font-black">Accessibility Mode</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider font-black ${
                accessibilityMode
                  ? 'bg-[#bde0ca] text-[#164e38]'
                  : 'bg-white/12 text-white/75'
              }`}
            >
              {accessibilityMode ? 'On' : 'Off'}
            </span>
          </span>
          <span className="text-xs leading-5 text-white/70 block mt-1">
            {accessibilityMode && selectedNeedLabels.length
              ? selectedNeedLabels.join(' · ')
              : accessibilityMode
                ? 'Choose needs to personalize discovery'
                : 'Set access needs for you or your group'}
          </span>
        </span>
        <ChevronRight size={19} className="text-white/70 shrink-0" aria-hidden="true" />
      </Link>

      <section className="mt-7">
        <h2 className="section-title">Travel DNA</h2>
        <div className="card p-4 mt-3">
          <div className="text-xs muted">Top interests</div>
          <div className="flex flex-wrap gap-2 mt-3">
            {['Food', 'Nature', 'Culture', 'Beaches', 'Adventure'].map((interest) => (
              <span className="chip" key={interest}>{interest}</span>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="soft-card p-3">
              <WalletCards size={18} />
              <div className="text-xs muted mt-2">Budget style</div>
              <div className="font-black text-sm">Balanced</div>
            </div>
            <div className="soft-card p-3">
              <SlidersHorizontal size={18} />
              <div className="text-xs muted mt-2">Travel pace</div>
              <div className="font-black text-sm">Moderate</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-7">
        <h2 className="section-title">Profile & insights</h2>
        <div className="card mt-3 divide-y divide-[#edf0ee]">
          {[
            [BarChart3, 'Travel analytics', '/analytics'],
            [Globe2, 'Visited countries', '/analytics'],
            [Heart, 'Travel preferences', '/planner'],
          ].map(([Icon, label, href]: any) => (
            <Link key={label} href={href} className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-xl bg-[#eef6f1] grid place-items-center text-[#176b4d]">
                <Icon size={19} />
              </div>
              <span className="font-bold flex-1">{label}</span>
              <ChevronRight size={18} className="muted" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
