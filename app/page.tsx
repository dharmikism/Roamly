'use client';

import Link from 'next/link';
import {
  Accessibility,
  ArrowRight,
  CalendarDays,
  MapPinned,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import DestinationCard from '@/components/DestinationCard';
import SectionHeader from '@/components/SectionHeader';
import { destinations } from '@/lib/data';
import { accessNeedOptions } from '@/lib/accessibility';
import { useRoamly } from '@/lib/store';
import { daysBetween, inr } from '@/lib/utils';

export default function Home() {
  const trips = useRoamly((state) => state.trips);
  const accessibilityMode = useRoamly((state) => state.accessibilityMode);
  const accessNeeds = useRoamly((state) => state.accessNeeds);
  const upcoming = trips.find((trip) => trip.status === 'upcoming');
  const selectedNeedLabels = accessNeedOptions
    .filter((option) => accessNeeds.includes(option.id))
    .map((option) => option.shortLabel);

  return (
    <div className="page fade-in">
      <header className="flex justify-between items-center mb-5">
        <div>
          <div className="text-xs muted font-bold">Good afternoon</div>
          <h1 className="text-2xl font-black tracking-tight">Where next?</h1>
        </div>
        <Link
          href="/profile"
          aria-label="Open profile"
          className="h-12 w-12 overflow-hidden rounded-2xl border border-[#d8e5dd] bg-[#e9f3ed] shadow-sm"
        >
          <img src="/logo.jpg" alt="" className="h-full w-full object-cover" />
        </Link>
      </header>

      <Link
        href="/discover"
        aria-label="Search cities, countries and attractions"
        className="input flex items-center gap-3 mb-4 text-[#7e8d86]"
      >
        <Search size={19} aria-hidden="true" />
        <span>Search cities, countries, attractions...</span>
      </Link>

      <Link
        href="/accessibility"
        aria-label={`Accessibility Mode is ${accessibilityMode ? 'on' : 'off'}. Open accessibility preferences.`}
        className={`mb-5 rounded-[24px] border p-4 flex items-center gap-3 ${
          accessibilityMode
            ? 'bg-[#edf7f1] border-[#cfe5d8]'
            : 'bg-[#faf8f1] border-[#ebe3cf]'
        }`}
      >
        <span
          className={`w-11 h-11 rounded-2xl grid place-items-center shrink-0 ${
            accessibilityMode
              ? 'bg-[#176b4d] text-white'
              : 'bg-[#f0e6ce] text-[#6f551f]'
          }`}
        >
          <Accessibility size={23} aria-hidden="true" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="flex gap-2 items-center">
            <span className="font-black">Accessibility Mode</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider font-black ${
                accessibilityMode
                  ? 'bg-[#cce9d7] text-[#176b4d]'
                  : 'bg-[#ece7dc] text-[#746b59]'
              }`}
            >
              {accessibilityMode ? 'On' : 'Off'}
            </span>
          </span>
          <span className="text-xs leading-5 muted block mt-0.5 truncate">
            {accessibilityMode && selectedNeedLabels.length
              ? `Ranking for ${selectedNeedLabels.join(', ')}`
              : accessibilityMode
                ? 'Choose your access needs'
                : 'Find places with documented access features'}
          </span>
        </span>
        <ArrowRight size={18} className="shrink-0" aria-hidden="true" />
      </Link>

      <Link
        href="/map"
        className="group relative block h-[260px] overflow-hidden rounded-[28px] bg-[#173f31] shadow-[0_18px_45px_rgba(19,57,43,.2)]"
        aria-label="Open the interactive destination map"
      >
        <div className="absolute inset-0 grid grid-cols-[1.45fr_.8fr] gap-1">
          <img
            src={destinations[4].image}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="grid grid-rows-2 gap-1">
            <img src={destinations[6].image} alt="" className="h-full w-full object-cover" />
            <img src={destinations[11].image} alt="" className="h-full w-full object-cover" />
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#102f27]/95 via-[#102f27]/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-5 text-white">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/16 backdrop-blur">
            <MapPinned size={22} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-black uppercase tracking-[.18em] text-[#c7e4d5]">
              Interactive map
            </span>
            <span className="mt-0.5 block text-xl font-black">See where every place is.</span>
            <span className="mt-1 block text-xs text-white/75">Move, zoom and tap pins for photo previews.</span>
          </span>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#163d30]">
            <ArrowRight size={18} aria-hidden="true" />
          </span>
        </div>
      </Link>

      <Link
        href="/planner"
        className="brand-grad text-white rounded-[26px] p-5 mt-5 block shadow-[0_14px_36px_rgba(18,76,53,.2)]"
      >
        <div className="flex justify-between items-start">
          <div className="w-11 h-11 bg-white/14 rounded-2xl grid place-items-center">
            <Sparkles aria-hidden="true" />
          </div>
          <ArrowRight aria-hidden="true" />
        </div>
        <div className="mt-8 text-[11px] uppercase tracking-[.18em] font-black text-[#bde0ca]">
          AI Travel Planner
        </div>
        <div className="text-2xl font-black mt-1">Plan a trip without the typing.</div>
        <p className="text-sm text-white/75 mt-2">
          Tap your budget, dates, pace and interests. Roamly builds the itinerary.
        </p>
      </Link>

      <div className="mt-7">
        <SectionHeader title="Trending now" href="/discover" />
        <div className="flex gap-4 overflow-x-auto hide-scrollbar -mx-1 px-1 pb-3">
          {destinations.slice(0, 4).map((destination) => (
            <DestinationCard key={destination.slug} d={destination} compact />
          ))}
        </div>
      </div>

      <div className="mt-6">
        <SectionHeader title="Smart Visit picks" href="/discover" label="Explore" />
        <div className="grid gap-3">
          {destinations.slice(1, 4).map((destination) => (
            <Link
              href={`/destination/${destination.slug}`}
              key={destination.slug}
              className="soft-card p-3 flex gap-3 items-center"
            >
              <img
                src={destination.image}
                alt=""
                className="w-20 h-20 object-cover rounded-2xl"
              />
              <div className="flex-1 min-w-0">
                <div className="font-black">{destination.name}</div>
                <div className="text-xs muted">Best value window</div>
                <div className="text-sm font-black text-[#176b4d] mt-1">
                  {destination.smartWindow}
                </div>
              </div>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>

      {upcoming && (
        <div className="mt-7">
          <SectionHeader title="Your next trip" href="/trips" />
          <Link href={`/trip?id=${upcoming.id}`} className="card overflow-hidden block">
            <img
              src={upcoming.image}
              alt={`${upcoming.destination} trip`}
              className="w-full h-40 object-cover"
            />
            <div className="p-4">
              <div className="flex justify-between">
                <div>
                  <div className="text-xs font-black text-[#176b4d] uppercase tracking-wider">
                    Upcoming
                  </div>
                  <div className="text-xl font-black mt-1">{upcoming.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-black">
                    {daysBetween(upcoming.startDate, upcoming.endDate)} days
                  </div>
                  <div className="text-xs muted">{inr(upcoming.budget)}</div>
                </div>
              </div>
              <div className="flex gap-4 text-xs muted mt-3">
                <span className="flex gap-1 items-center">
                  <CalendarDays size={14} aria-hidden="true" />
                  {upcoming.startDate}
                </span>
                <span className="flex gap-1 items-center">
                  <MapPin size={14} aria-hidden="true" />
                  {upcoming.destination}
                </span>
              </div>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
