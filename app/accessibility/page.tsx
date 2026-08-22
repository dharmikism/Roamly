'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  Ear,
  ExternalLink,
  Eye,
  MapPin,
  MessageSquareText,
  ShieldCheck,
} from 'lucide-react';
import { destinations } from '@/lib/data';
import {
  accessNeedOptions,
  accessibilityBySlug,
  accessibilityMatch,
  accessibilityScore,
  accessibilityScoresBySlug,
  placesForNeeds,
  type AccessSupport,
} from '@/lib/accessibility';
import { type AccessNeed } from '@/lib/types';
import { useRoamly } from '@/lib/store';

const needIcons = {
  mobility: Accessibility,
  vision: Eye,
  hearing: Ear,
  communication: MessageSquareText,
} satisfies Record<AccessNeed, typeof Accessibility>;

const supportCopy: Record<AccessSupport, { label: string; className: string }> = {
  yes: { label: 'Documented', className: 'bg-[#e4f4ea] text-[#176b4d]' },
  limited: { label: 'Limited', className: 'bg-[#fff3d8] text-[#865d08]' },
  unknown: { label: 'Not documented', className: 'bg-[#f0f2f1] text-[#66736d]' },
};

export default function AccessibilityPage() {
  const accessibilityMode = useRoamly((state) => state.accessibilityMode);
  const accessNeeds = useRoamly((state) => state.accessNeeds);
  const setAccessibilityMode = useRoamly((state) => state.setAccessibilityMode);
  const toggleAccessNeed = useRoamly((state) => state.toggleAccessNeed);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const rankedDestinations = useMemo(
    () =>
      destinations
        .filter((destination) => Boolean(accessibilityScoresBySlug[destination.slug]))
        .map((destination) => ({
          destination,
          match: accessibilityMatch(destination.slug, accessNeeds),
        }))
        .sort((a, b) => b.match - a.match || b.destination.rating - a.destination.rating),
    [accessNeeds],
  );

  const selected =
    rankedDestinations.find(({ destination }) => destination.slug === selectedSlug)
    ?? rankedDestinations[0];
  const selectedProfile = selected
    ? accessibilityBySlug[selected.destination.slug]
    : undefined;
  const selectedPlaces = selected
    ? placesForNeeds(selected.destination.slug, accessNeeds)
    : [];
  const visibleNeeds = accessNeeds.length
    ? accessNeedOptions.filter((option) => accessNeeds.includes(option.id))
    : accessNeedOptions;

  return (
    <div className="page fade-in">
      <header>
        <Link
          href="/"
          aria-label="Back to home"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#176b4d]"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Home
        </Link>
        <div className="mt-5 flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#e5f4eb] text-[#176b4d] grid place-items-center shrink-0">
            <Accessibility size={26} aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-black tracking-[.16em] uppercase text-[#176b4d]">
              Travel that fits you
            </div>
            <h1 className="text-3xl font-black tracking-tight mt-1">Accessibility Mode</h1>
          </div>
        </div>
        <p className="text-sm leading-6 muted mt-3">
          Rank destinations using documented access features at selected venues and transport
          services.
        </p>
      </header>

      <section className="card p-4 mt-5" aria-labelledby="mode-heading">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <h2 id="mode-heading" className="font-black">Use Accessibility Mode</h2>
            <p className="text-xs leading-5 muted mt-1">
              When on, Discover and destination cards prioritize your selected needs.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={accessibilityMode}
            aria-label="Use Accessibility Mode"
            onClick={() => setAccessibilityMode(!accessibilityMode)}
            className={`relative w-14 h-8 rounded-full p-1 transition-colors shrink-0 ${
              accessibilityMode ? 'bg-[#176b4d]' : 'bg-[#cbd3cf]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                accessibilityMode ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
        <div
          aria-live="polite"
          className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold ${
            accessibilityMode
              ? 'bg-[#edf7f1] text-[#176b4d]'
              : 'bg-[#f3f5f4] text-[#66736d]'
          }`}
        >
          {accessibilityMode
            ? `Mode on${accessNeeds.length ? ` · ${accessNeeds.length} need${accessNeeds.length === 1 ? '' : 's'} selected` : ' · choose your needs below'}`
            : 'Mode off · your selections remain saved'}
        </div>
      </section>

      <section className="mt-7" aria-labelledby="needs-heading">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="needs-heading" className="section-title">What support matters?</h2>
            <p className="text-xs muted mt-1">Choose any that apply to you or someone travelling with you.</p>
          </div>
          {accessNeeds.length > 0 && (
            <span className="text-xs font-black text-[#176b4d] shrink-0">
              {accessNeeds.length} selected
            </span>
          )}
        </div>
        <div className="grid gap-3 mt-4">
          {accessNeedOptions.map((option) => {
            const selectedNeed = accessNeeds.includes(option.id);
            const Icon = needIcons[option.id];
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selectedNeed}
                onClick={() => toggleAccessNeed(option.id)}
                className={`text-left rounded-[20px] border p-4 flex items-start gap-3 transition-colors ${
                  selectedNeed
                    ? 'border-[#176b4d] bg-[#edf7f1]'
                    : 'border-[#e2e8e4] bg-white'
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${
                    selectedNeed ? 'bg-[#176b4d] text-white' : 'bg-[#f1f5f3] text-[#385347]'
                  }`}
                >
                  <Icon size={21} aria-hidden="true" />
                </span>
                <span className="flex-1">
                  <span className="font-black block">{option.label}</span>
                  <span className="text-xs leading-5 muted block mt-1">{option.description}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 mt-1 rounded-full border-2 grid place-items-center text-[11px] font-black ${
                    selectedNeed
                      ? 'border-[#176b4d] bg-[#176b4d] text-white'
                      : 'border-[#b8c3bd]'
                  }`}
                >
                  {selectedNeed ? '✓' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="ranked-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="ranked-heading" className="section-title">
              {accessNeeds.length ? 'Best documented matches' : 'Explore access guides'}
            </h2>
            <p className="text-xs muted mt-1">
              {accessNeeds.length
                ? 'Ranked by your selected needs.'
                : 'Select a need to create your ranking.'}
            </p>
          </div>
          <Link href="/discover" className="text-xs font-black text-[#176b4d] shrink-0">
            Discover all
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto hide-scrollbar mt-4 pb-2 -mx-1 px-1">
          {rankedDestinations.map(({ destination, match }) => {
            const isSelected = selected?.destination.slug === destination.slug;
            const placeCount = accessibilityBySlug[destination.slug]?.places.length ?? 0;
            return (
              <button
                type="button"
                key={destination.slug}
                aria-pressed={isSelected}
                aria-label={`Show accessibility evidence for ${destination.name}`}
                onClick={() => setSelectedSlug(destination.slug)}
                className={`min-w-[168px] w-[168px] overflow-hidden text-left rounded-[20px] border bg-white ${
                  isSelected
                    ? 'border-[#176b4d] shadow-[0_8px_24px_rgba(23,107,77,.12)]'
                    : 'border-[#e2e8e4]'
                }`}
              >
                <img
                  src={destination.image}
                  alt=""
                  className="w-full h-24 object-cover"
                />
                <span className="block p-3">
                  <span className="font-black block truncate">{destination.name}</span>
                  <span className="text-[11px] muted block mt-0.5 truncate">{destination.country}</span>
                  <span className="text-xs font-black text-[#176b4d] block mt-2">
                    {accessNeeds.length
                      ? `${match}% demo match`
                      : placeCount
                        ? `${placeCount} checked place${placeCount === 1 ? '' : 's'}`
                        : 'Demo scores available'}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {selected && selectedProfile && (
        <section className="mt-6" aria-labelledby="evidence-heading">
          <div className="card p-5">
            <div className="flex justify-between gap-4 items-start">
              <div>
                <div className="text-[11px] uppercase tracking-[.14em] font-black text-[#176b4d]">
                  Selected destination
                </div>
                <h2 id="evidence-heading" className="text-2xl font-black mt-1">
                  {selected.destination.name}
                </h2>
                <p className="text-xs muted mt-1">Evidence checked {selectedProfile.checkedAt}</p>
              </div>
              {accessNeeds.length > 0 && (
                <div className="rounded-2xl bg-[#edf7f1] px-3 py-2 text-center shrink-0">
                  <div className="text-lg font-black text-[#176b4d]">{selected.match}%</div>
                  <div className="text-[9px] uppercase tracking-wider font-black text-[#527263]">
                    venue match
                  </div>
                </div>
              )}
            </div>
            <p className="text-sm leading-6 mt-4">{selectedProfile.summary}</p>
            <div className="mt-3 rounded-2xl bg-[#fff8e8] border border-[#f3dfae] p-3 flex gap-2">
              <CircleAlert size={17} className="text-[#8a630d] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs leading-5 text-[#6c531d]">
                {selectedProfile.planningNote}
              </p>
            </div>
          </div>

          <div className="grid gap-3 mt-3">
            {selectedPlaces.map((place) => (
              <article key={place.name} className="soft-card p-4">
                <div className="flex gap-2 items-start">
                  <MapPin size={18} className="text-[#176b4d] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-black">{place.name}</h3>
                    <div className="flex flex-wrap gap-1.5 mt-2" aria-label="Documented support">
                      {visibleNeeds.map((option) => {
                        const status = supportCopy[place.support[option.id]];
                        return (
                          <span
                            key={option.id}
                            className={`rounded-full px-2 py-1 text-[10px] font-bold ${status.className}`}
                          >
                            {option.shortLabel}: {status.label}
                          </span>
                        );
                      })}
                    </div>
                    <p className="text-xs leading-5 mt-3">{place.evidence}</p>
                    {place.limitations && (
                      <p className="text-xs leading-5 text-[#7b5811] mt-2">
                        <b>Limitation:</b> {place.limitations}
                      </p>
                    )}
                    <a
                      href={place.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open source: ${place.sourceLabel}`}
                      className="inline-flex items-center gap-1.5 text-xs font-black text-[#176b4d] mt-3"
                    >
                      {place.sourceLabel}
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
            {!selectedPlaces.length && (
              <div className="soft-card p-5 text-center">
                <div className="font-black">No matching evidence found</div>
                <p className="text-xs leading-5 muted mt-1">
                  This does not prove a place is inaccessible. Contact venues directly before
                  deciding.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {selected && !selectedProfile && (
        <section className="mt-6" aria-labelledby="demo-score-heading">
          <div className="card p-5">
            <div className="text-[11px] font-black uppercase tracking-[.14em] text-[#176b4d]">
              Selected destination
            </div>
            <h2 id="demo-score-heading" className="mt-1 text-2xl font-black">
              {selected.destination.name}
            </h2>
            <p className="mt-2 text-xs leading-5 muted">
              These percentages are demo ranking values, not verified accessibility claims.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {visibleNeeds.map((option) => (
                <div key={option.id} className="rounded-xl bg-[#edf7f1] p-3">
                  <div className="text-[10px] font-bold text-[#527263]">{option.shortLabel}</div>
                  <div className="mt-1 text-xl font-black text-[#176b4d]">
                    {accessibilityScore(selected.destination.slug, option.id)}%
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-4 muted">
              {accessibilityScoresBySlug[selected.destination.slug]?.note}
            </p>
          </div>
        </section>
      )}

      <aside className="mt-6 rounded-[22px] bg-[#163d30] text-white p-5" aria-label="Accessibility evidence note">
        <div className="flex gap-3 items-start">
          <ShieldCheck size={23} className="text-[#bde0ca] shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-black">Verify before you book</h2>
            <p className="text-xs leading-5 text-white/75 mt-1">
              Evidence is venue-specific, may change, and does not certify an entire destination.
              Confirm the exact entrance, route, toilet, service and booking requirements with the
              venue and transport provider.
            </p>
          </div>
        </div>
        <Link
          href="/discover"
          className="mt-4 bg-white text-[#163d30] rounded-2xl px-4 py-3 font-black text-sm flex items-center justify-between"
        >
          Browse ranked destinations
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </aside>
    </div>
  );
}
