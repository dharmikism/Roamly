'use client';

import Link from 'next/link';
import { ExternalLink, Navigation, Search, Settings, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { accessibilityScore } from '@/lib/accessibility';
import { destinations } from '@/lib/data';
import { destinationCoordinates } from '@/lib/destinationMeta';
import { indiaPlaces } from '@/lib/indiaPlaces';
import { speak } from '@/lib/speak';
import { openAccessibilitySettings } from '@/lib/accessibility-settings';

const gradeOneBraille: Record<string, string> = {
  '⠁': 'a', '⠃': 'b', '⠉': 'c', '⠙': 'd', '⠑': 'e', '⠋': 'f', '⠛': 'g',
  '⠓': 'h', '⠊': 'i', '⠚': 'j', '⠅': 'k', '⠇': 'l', '⠍': 'm', '⠝': 'n',
  '⠕': 'o', '⠏': 'p', '⠟': 'q', '⠗': 'r', '⠎': 's', '⠞': 't', '⠥': 'u',
  '⠧': 'v', '⠺': 'w', '⠭': 'x', '⠽': 'y', '⠵': 'z', '⠀': ' ',
};

function decodeBraille(value: string) {
  return [...value].map((character) => gradeOneBraille[character] ?? character).join('');
}

type AccessiblePlace = {
  id: string;
  name: string;
  area: string;
  description: string;
  score: number;
  latitude: number;
  longitude: number;
  href: string;
};

export default function AccessibleMapGuide() {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(20);
  const [announcement, setAnnouncement] = useState('');
  const [voiceStatus, setVoiceStatus] = useState('');
  const normalizedQuery = decodeBraille(query).trim().toLocaleLowerCase();

  const places = useMemo<AccessiblePlace[]>(() => {
    const featured = destinations.flatMap((destination) => {
      const coordinates = destinationCoordinates[destination.slug];
      if (!coordinates) return [];
      return [{
        id: `destination-${destination.slug}`,
        name: destination.name,
        area: destination.country,
        description: `${destination.category}. Best time ${destination.bestTime}. ${destination.description}`,
        score: accessibilityScore(destination.slug, 'vision'),
        latitude: coordinates[0],
        longitude: coordinates[1],
        href: `/destination/${destination.slug}`,
      }];
    });
    const india = indiaPlaces.map((place) => ({
      id: `india-${place.id}`,
      name: place.name,
      area: `${place.city}, India`,
      description: `${place.characteristics.join(', ') || 'Local attraction'}. Accessibility values are demo estimates and must be confirmed locally.`,
      score: place.accessibility.vision,
      latitude: place.latitude,
      longitude: place.longitude,
      href: `/planner?destination=${encodeURIComponent(`india:${place.id}`)}`,
    }));
    return [...featured, ...india]
      .filter((place) => !normalizedQuery || `${place.name} ${place.area} ${place.description}`.toLocaleLowerCase().includes(normalizedQuery))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }, [normalizedQuery]);

  const visible = places.slice(0, limit);

  function speakPlace(place: AccessiblePlace) {
    const text = `${place.name}, ${place.area}. Blind and low vision demo match ${place.score} percent. ${place.description}`;
    setAnnouncement(text);
    void speak(text).then((spoken) => setVoiceStatus(spoken ? 'TalkBack read the place details.' : 'TalkBack is off. Turn it on to hear place details.'));
  }

  return (
    <section aria-labelledby="accessible-map-heading" className="rounded-[26px] border border-[#cfe5d8] bg-[#f3faf6] p-4">
      <h2 id="accessible-map-heading" className="text-xl font-black">Non-visual place explorer</h2>
      <p className="mt-1 text-sm leading-6 text-[#52675e]">
        Designed for TalkBack, screen readers and refreshable Braille displays. Results are ordered by the blind and low-vision demo score.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => void speak('TalkBack map is working').then((spoken) => setVoiceStatus(spoken ? 'TalkBack is working.' : 'TalkBack is off. Open settings to turn it on.'))} className="secondary flex items-center justify-center gap-2 text-xs">
          <Volume2 size={16} aria-hidden="true" /> Test TalkBack
        </button>
        <button
          type="button"
          onClick={() => void openAccessibilitySettings().catch((error) => setAnnouncement(error instanceof Error ? error.message : 'Could not open settings.'))}
          className="secondary flex items-center justify-center gap-2 text-xs"
        >
          <Settings size={16} aria-hidden="true" /> TalkBack settings
        </button>
      </div>
      {voiceStatus && <p role="status" className="mt-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#52675e]">{voiceStatus}</p>}

      <label className="mt-4 block" htmlFor="accessible-map-search">
        <span className="text-sm font-black">Search place or city</span>
        <span className="relative mt-2 block">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#63756d]" aria-hidden="true" />
          <input
            id="accessible-map-search"
            type="search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setLimit(20); }}
            autoComplete="off"
            className="input pl-11"
            aria-describedby="braille-search-help map-result-count"
          />
        </span>
      </label>
      <p id="braille-search-help" className="mt-2 text-xs leading-5 muted">
        Works with Android Braille keyboards. Grade-1 Unicode Braille such as ⠛⠕⠁ for “goa” is also accepted.
      </p>
      <p id="map-result-count" role="status" className="mt-3 text-sm font-bold text-[#176b4d]">
        {places.length} matching place{places.length === 1 ? '' : 's'}; showing {visible.length}.
      </p>

      <ol className="mt-3 grid gap-3" aria-label="Accessible map results">
        {visible.map((place, index) => (
          <li key={place.id} className="rounded-2xl border border-[#dce9e1] bg-white p-4">
            <article aria-labelledby={`${place.id}-name`}>
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#e8f4ed] text-sm font-black text-[#176b4d]">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 id={`${place.id}-name`} className="font-black">{place.name}</h3>
                  <p className="text-xs font-bold text-[#52675e]">{place.area}</p>
                  <p className="mt-2 text-xs leading-5">{place.description}</p>
                  <p className="mt-2 text-xs font-black text-[#176b4d]">Blind and low-vision demo match: {place.score}%</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button type="button" onClick={() => speakPlace(place)} className="secondary flex items-center justify-center gap-1 px-2 text-xs" aria-label={`Read details for ${place.name} aloud`}>
                  <Volume2 size={15} aria-hidden="true" /> Hear
                </button>
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`} target="_blank" rel="noreferrer" className="secondary flex items-center justify-center gap-1 px-2 text-xs" aria-label={`Open directions to ${place.name} in Google Maps`}>
                  <Navigation size={15} aria-hidden="true" /> Route
                </a>
                <Link href={place.href} className="primary flex items-center justify-center gap-1 px-2 text-xs" aria-label={`Open ${place.name}`}>
                  Details <ExternalLink size={13} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ol>

      {!visible.length && <p className="mt-4 rounded-2xl bg-white p-4 text-sm">No places match that search.</p>}
      {visible.length < places.length && (
        <button type="button" onClick={() => setLimit((current) => current + 20)} className="secondary mt-4 w-full" aria-label={`Show 20 more places. ${places.length - visible.length} remain`}>
          Show 20 more
        </button>
      )}
      <p className="sr-only" aria-live="assertive">{announcement}</p>
    </section>
  );
}
