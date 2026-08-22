'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Accessibility,
  ArrowRight,
  MapPinned,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import DestinationCard from '@/components/DestinationCard';
import { destinations } from '@/lib/data';
import { accessibilityMatch, accessNeedOptions } from '@/lib/accessibility';
import { useRoamly } from '@/lib/store';

const categories = ['All', 'Beach', 'Culture', 'Nature', 'Food', 'Adventure', 'City'];

export default function Discover() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const accessibilityMode = useRoamly((state) => state.accessibilityMode);
  const accessNeeds = useRoamly((state) => state.accessNeeds);

  const selectedNeedLabels = accessNeedOptions
    .filter((option) => accessNeeds.includes(option.id))
    .map((option) => option.shortLabel);

  const list = useMemo(() => {
    const filtered = destinations.filter(
      (destination) =>
        (!query
          || `${destination.name} ${destination.country} ${destination.category} ${destination.activities.join(' ')} ${destination.attractions.join(' ')}`
            .toLowerCase()
            .includes(query.toLowerCase()))
        && (category === 'All'
          || `${destination.category} ${destination.tags.join(' ')}`
            .toLowerCase()
            .includes(category.toLowerCase())),
    );

    if (!accessibilityMode || !accessNeeds.length) return filtered;
    return [...filtered].sort(
      (a, b) =>
        accessibilityMatch(b.slug, accessNeeds) - accessibilityMatch(a.slug, accessNeeds)
        || b.rating - a.rating,
    );
  }, [query, category, accessibilityMode, accessNeeds]);

  return (
    <div className="page fade-in">
      <header className="flex items-end justify-between gap-4">
        <div>
          <div className="text-xs font-black tracking-[.16em] uppercase text-[#176b4d]">
            Discover
          </div>
          <h1 className="text-3xl font-black tracking-tight mt-1">Find your kind of place.</h1>
        </div>
        <Link
          href="/map"
          aria-label="Open destination map"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#e9f3ed] text-[#176b4d]"
        >
          <MapPinned size={22} aria-hidden="true" />
        </Link>
      </header>

      <div className="mt-5 flex gap-2">
        <label className="input flex items-center gap-2 flex-1">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search destinations</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="bg-transparent outline-none w-full text-sm"
            placeholder="Search anywhere"
            aria-label="Search destinations"
          />
        </label>
        <button
          type="button"
          aria-label="Reset category filter"
          onClick={() => setCategory('All')}
          className="w-12 rounded-2xl bg-[#163d30] text-white grid place-items-center"
        >
          <SlidersHorizontal size={19} aria-hidden="true" />
        </button>
      </div>

      <div
        className="flex gap-2 overflow-x-auto hide-scrollbar mt-4 pb-1"
        aria-label="Destination categories"
      >
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={`chip ${category === item ? 'active' : ''}`}
          >
            {item}
          </button>
        ))}
      </div>

      {accessibilityMode && (
        <section
          className="mt-5 rounded-[22px] bg-[#edf7f1] border border-[#d6eade] p-4"
          aria-label="Accessibility Mode status"
        >
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#176b4d] text-white grid place-items-center shrink-0">
              <Accessibility size={21} aria-hidden="true" />
            </span>
            <div className="flex-1 min-w-0">
              <div className="font-black text-[#164e38]">Accessibility Mode is on</div>
              <p className="text-xs leading-5 text-[#527263] mt-1">
                {accessNeeds.length
                  ? `Results are ranked by documented venue support for ${selectedNeedLabels.join(', ')}.`
                  : 'Choose your access needs to rank results by documented venue support.'}
              </p>
              <p className="text-[11px] leading-4 text-[#61776d] mt-1">
                Evidence is venue-specific. Always verify before booking.
              </p>
            </div>
            <Link
              href="/accessibility"
              aria-label="Change Accessibility Mode preferences"
              className="w-9 h-9 rounded-xl bg-white grid place-items-center text-[#176b4d] shrink-0"
            >
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <Link
        href="/india-places"
        className="mt-5 flex items-center justify-between rounded-[22px] bg-[#163d30] p-4 text-white"
      >
        <span>
          <span className="block text-[10px] font-black uppercase tracking-[.15em] text-white/65">Full imported catalogue</span>
          <span className="mt-1 block text-lg font-black">Explore places across India</span>
          <span className="mt-1 block text-xs text-white/70">13 cities · map coordinates · accessibility estimates</span>
        </span>
        <ArrowRight size={20} aria-hidden="true" />
      </Link>

      <div className="mt-5 grid gap-5">
        {list.map((destination) => (
          <DestinationCard key={destination.slug} d={destination} />
        ))}
        {!list.length && (
          <div className="soft-card p-8 text-center">
            <div className="font-black">No matches yet</div>
            <p className="text-sm muted mt-1">Try another city, activity or travel style.</p>
          </div>
        )}
      </div>
    </div>
  );
}
