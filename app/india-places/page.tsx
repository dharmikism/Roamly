'use client';

import Link from 'next/link';
import { Accessibility, ArrowLeft, MapPinned, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { accessNeedOptions } from '@/lib/accessibility';
import { indiaPlaceCities, indiaPlaceImage, indiaPlaceMatch, indiaPlaces } from '@/lib/indiaPlaces';
import { useRoamly } from '@/lib/store';

export default function IndiaPlacesPage() {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All cities');
  const [limit, setLimit] = useState(60);
  const accessNeeds = useRoamly((state) => state.accessNeeds);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return indiaPlaces
      .filter((place) => city === 'All cities' || place.city === city)
      .filter((place) =>
        !normalizedQuery
        || `${place.name} ${place.city} ${place.characteristics.join(' ')}`
          .toLowerCase()
          .includes(normalizedQuery),
      )
      .sort((a, b) =>
        accessNeeds.length
          ? indiaPlaceMatch(b, accessNeeds) - indiaPlaceMatch(a, accessNeeds)
          : a.name.localeCompare(b.name),
      );
  }, [query, city, accessNeeds]);

  return (
    <div className="page fade-in">
      <header>
        <Link href="/discover" className="inline-flex items-center gap-2 text-sm font-bold text-[#176b4d]">
          <ArrowLeft size={17} aria-hidden="true" /> Discover
        </Link>
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-black uppercase tracking-[.16em] text-[#176b4d]">India dataset</div>
            <h1 className="mt-1 text-3xl font-black">India, place by place.</h1>
            <p className="mt-2 text-sm leading-5 muted">All valid citywise locations from the supplied dataset.</p>
          </div>
          <Link href="/map" aria-label="View India places on map" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#e9f3ed] text-[#176b4d]">
            <MapPinned size={22} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className="mt-5 grid gap-2">
        <label className="input flex items-center gap-2">
          <Search size={18} aria-hidden="true" />
          <input value={query} onChange={(event) => { setQuery(event.target.value); setLimit(60); }} placeholder="Search all India places" className="min-w-0 flex-1 bg-transparent outline-none" />
        </label>
        <select value={city} onChange={(event) => { setCity(event.target.value); setLimit(60); }} className="input" aria-label="Filter by city">
          <option>All cities</option>
          {indiaPlaceCities.map((name) => <option key={name}>{name}</option>)}
        </select>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs muted">
        <span>Matching places</span>
        {accessNeeds.length > 0 && <span className="font-bold text-[#176b4d]">Sorted by access match</span>}
      </div>

      <div className="mt-4 grid gap-3">
        {filtered.slice(0, limit).map((place) => (
          <article key={place.id} className="card overflow-hidden">
            <div className="flex gap-3 p-3">
              <img src={indiaPlaceImage(place)} alt="" className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-black uppercase tracking-wider text-[#176b4d]">{place.city}</div>
                <h2 className="mt-0.5 font-black leading-5">{place.name}</h2>
                <div className="mt-2 flex flex-wrap gap-1">
                  {accessNeedOptions.map((need) => (
                    <span key={need.id} className="rounded-full bg-[#edf7f1] px-2 py-1 text-[9px] font-bold text-[#176b4d]">
                      {need.shortLabel} {place.accessibility[need.id]}%
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-[#e6ebe8] px-4 py-3">
              <span className="flex items-center gap-1 text-[10px] muted"><Accessibility size={13} /> Demo estimates</span>
              <Link href={`/planner?destination=${encodeURIComponent(`india:${place.id}`)}`} className="text-xs font-black text-[#176b4d]">Plan here →</Link>
            </div>
          </article>
        ))}
      </div>

      {limit < filtered.length && (
        <button type="button" onClick={() => setLimit((value) => value + 60)} className="secondary mt-5 w-full">Load 60 more</button>
      )}
    </div>
  );
}
