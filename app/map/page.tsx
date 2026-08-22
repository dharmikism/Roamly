'use client';

import Link from 'next/link';
import { Accessibility, ArrowRight, Camera, MapPinned, Star, Volume2 } from 'lucide-react';
import { useMemo } from 'react';
import MapExplorer from '@/components/MapExplorer';
import { accessibilityMatch, accessNeedOptions } from '@/lib/accessibility';
import { destinations } from '@/lib/data';
import { useRoamly } from '@/lib/store';

export default function MapPage() {
  const accessibilityMode = useRoamly((state) => state.accessibilityMode);
  const accessNeeds = useRoamly((state) => state.accessNeeds);

  const orderedDestinations = useMemo(() => {
    if (!accessibilityMode || !accessNeeds.length) return destinations;
    return [...destinations].sort(
      (a, b) =>
        accessibilityMatch(b.slug, accessNeeds) - accessibilityMatch(a.slug, accessNeeds)
        || b.rating - a.rating,
    );
  }, [accessibilityMode, accessNeeds]);

  const selectedNeedLabels = accessNeedOptions
    .filter((option) => accessNeeds.includes(option.id))
    .map((option) => option.shortLabel);

  return (
    <div className="page fade-in">
      <header className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-[.16em] text-[#176b4d]">
            <MapPinned size={15} aria-hidden="true" /> Explore
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight">Your world, on the map.</h1>
          <p className="mt-2 text-sm leading-5 muted">Move around, zoom in and tap a pin to see the place.</p>
        </div>
        <Link
          href="/discover"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#e9f3ed] text-[#176b4d]"
          aria-label="Browse all destinations"
        >
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </header>

      {accessibilityMode && (
        <Link
          href="/accessibility"
          className="mt-5 flex items-center gap-3 rounded-[20px] border border-[#d6eade] bg-[#edf7f1] p-3"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#176b4d] text-white">
            <Accessibility size={20} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-black text-[#164e38]">Accessibility map is active</span>
            <span className="mt-0.5 block truncate text-xs text-[#527263]">
              {selectedNeedLabels.length
                ? `Prioritising ${selectedNeedLabels.join(', ')}`
                : 'Choose needs to prioritise matching places'}
            </span>
          </span>
          <ArrowRight size={17} className="shrink-0 text-[#176b4d]" aria-hidden="true" />
        </Link>
      )}

      <Link href="/map/accessible" className="mt-5 flex items-center gap-3 rounded-[20px] bg-[#163d30] p-4 text-white" aria-label="Open separate TalkBack and Braille map">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/15">
          <Volume2 size={21} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-black">Open TalkBack map</span>
          <span className="mt-0.5 block text-xs leading-5 text-white/75">Separate searchable map for screen readers and Braille displays.</span>
        </span>
        <ArrowRight size={18} aria-hidden="true" />
      </Link>

      <div className="mt-5"><MapExplorer /></div>

      <section className="mt-7" aria-labelledby="places-on-map-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[.16em] text-[#176b4d]">
              <Camera size={14} aria-hidden="true" /> Photo guide
            </div>
            <h2 id="places-on-map-heading" className="mt-1 text-xl font-black">
              Places on this map
            </h2>
          </div>
          <Link href="/discover" className="text-xs font-black text-[#176b4d]">
            View all
          </Link>
        </div>

        <div className="-mx-1 mt-4 flex snap-x gap-3 overflow-x-auto px-1 pb-4 hide-scrollbar">
          {orderedDestinations.slice(0, 8).map((destination) => (
            <Link
              href={`/destination/${destination.slug}`}
              key={destination.slug}
              className="card group relative h-[220px] w-[178px] shrink-0 snap-start overflow-hidden"
              aria-label={`Explore ${destination.name}, ${destination.country}`}
            >
              <img
                src={destination.image}
                alt={`${destination.name}, ${destination.country}`}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 block p-4 text-white">
                <span className="block text-[10px] font-black uppercase tracking-wider text-white/70">
                  {destination.country}
                </span>
                <span className="mt-0.5 block text-lg font-black">{destination.name}</span>
                <span className="mt-1 flex items-center gap-1 text-xs font-bold text-white/85">
                  <Star size={13} fill="currentColor" aria-hidden="true" /> {destination.rating}
                  <span aria-hidden="true">·</span> {destination.category}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <p className="mt-1 text-center text-[11px] leading-4 muted">
        Photos are destination previews. Map and accessibility details may change, so verify before travel.
      </p>
    </div>
  );
}
