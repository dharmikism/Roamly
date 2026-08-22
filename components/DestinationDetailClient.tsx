'use client';

import Link from 'next/link';
import {
  Accessibility,
  ArrowLeft,
  Bookmark,
  Check,
  CircleAlert,
  CloudSun,
  ExternalLink,
  IndianRupee,
  MapPin,
  Star,
  Users,
} from 'lucide-react';
import { type Destination } from '@/lib/types';
import {
  accessibilityBySlug,
  accessibilityMatch,
  accessibilityScore,
  accessibilityScoresBySlug,
  accessNeedOptions,
  destinationSupport,
  placesForNeeds,
  type AccessSupport,
} from '@/lib/accessibility';
import SmartWindow from './SmartWindow';
import { useRoamly } from '@/lib/store';
import { inr } from '@/lib/utils';

const supportCopy: Record<AccessSupport, { label: string; className: string }> = {
  yes: { label: 'Documented', className: 'bg-[#e4f4ea] text-[#176b4d]' },
  limited: { label: 'Limited', className: 'bg-[#fff3d8] text-[#865d08]' },
  unknown: { label: 'Not documented', className: 'bg-[#eef1ef] text-[#68756f]' },
};

export default function DestinationDetailClient({ d }: { d: Destination }) {
  const saved = useRoamly((state) => state.saved.includes(d.slug));
  const toggleSaved = useRoamly((state) => state.toggleSaved);
  const accessibilityMode = useRoamly((state) => state.accessibilityMode);
  const accessNeeds = useRoamly((state) => state.accessNeeds);
  const accessProfile = accessibilityBySlug[d.slug];
  const scoreProfile = accessibilityScoresBySlug[d.slug];
  const activeNeeds = accessibilityMode ? accessNeeds : [];
  const visibleNeedOptions = activeNeeds.length
    ? accessNeedOptions.filter((option) => activeNeeds.includes(option.id))
    : accessNeedOptions;
  const matchingPlaces = placesForNeeds(d.slug, activeNeeds);
  const match = accessibilityMatch(d.slug, activeNeeds);

  return (
    <div className="fade-in">
      <div className="relative h-[330px]">
        <img
          src={d.image}
          alt={`${d.name}, ${d.country}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        <Link
          href="/discover"
          aria-label="Back to Discover"
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/92 grid place-items-center"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={() => toggleSaved(d.slug)}
          aria-label={saved ? `Remove ${d.name} from saved destinations` : `Save ${d.name}`}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/92 grid place-items-center"
        >
          <Bookmark
            size={19}
            fill={saved ? '#176b4d' : 'none'}
            color={saved ? '#176b4d' : '#223b31'}
            aria-hidden="true"
          />
        </button>
        <div className="absolute bottom-5 left-5 right-5 text-white">
          <div className="text-sm">{d.country} · {d.continent}</div>
          <div className="flex items-end justify-between">
            <h1 className="text-4xl font-black tracking-tight">{d.name}</h1>
            <div className="flex items-center gap-1 font-black" aria-label={`${d.rating} star rating`}>
              <Star size={16} fill="#ffbf3f" color="#ffbf3f" aria-hidden="true" />
              {d.rating}
            </div>
          </div>
        </div>
      </div>

      <div className="page -mt-1">
        <p className="text-[15px] leading-6 muted">{d.description}</p>
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="soft-card p-3">
            <IndianRupee size={17} aria-hidden="true" />
            <div className="text-[10px] muted mt-2">Daily budget</div>
            <div className="text-xs font-black">{inr(d.dailyBudget)}</div>
          </div>
          <div className="soft-card p-3">
            <CloudSun size={17} aria-hidden="true" />
            <div className="text-[10px] muted mt-2">Weather</div>
            <div className="text-xs font-black">{d.weather.split('·')[0]}</div>
          </div>
          <div className="soft-card p-3">
            <Users size={17} aria-hidden="true" />
            <div className="text-[10px] muted mt-2">Crowds</div>
            <div className="text-xs font-black">{d.crowd}</div>
          </div>
        </div>

        <div className="mt-5">
          <SmartWindow d={d} />
        </div>

        <section className="mt-7" aria-labelledby="accessibility-heading">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Accessibility size={21} className="text-[#176b4d]" aria-hidden="true" />
                <h2 id="accessibility-heading" className="section-title">
                  Accessibility overview
                </h2>
              </div>
              <p className="text-xs muted mt-1">
                Demo percentages plus venue evidence where available.
              </p>
            </div>
            <Link
              href="/accessibility"
              className="text-xs font-black text-[#176b4d] shrink-0 mt-1"
            >
              {accessibilityMode ? 'Change needs' : 'Set needs'}
            </Link>
          </div>

          {scoreProfile && (
            <div className="mt-3 rounded-[20px] border border-[#d6eade] bg-[#f0f8f3] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-[.14em] text-[#176b4d]">
                    Demo suitability estimate
                  </div>
                  <p className="mt-1 text-[11px] leading-4 text-[#61776d]">
                    Ranking aid only — not an accessibility certification.
                  </p>
                </div>
                {activeNeeds.length > 0 && (
                  <div className="rounded-xl bg-white px-3 py-2 text-lg font-black text-[#176b4d]">
                    {match}%
                  </div>
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {visibleNeedOptions.map((option) => (
                  <div key={option.id} className="rounded-xl bg-white p-3">
                    <div className="text-[10px] font-bold text-[#61776d]">{option.shortLabel}</div>
                    <div className="mt-0.5 text-xl font-black text-[#176b4d]">
                      {accessibilityScore(d.slug, option.id)}%
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10px] leading-4 text-[#61776d]">{scoreProfile.note}</p>
            </div>
          )}

          {accessProfile ? (
            <>
              <div className="card p-4 mt-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-[.14em] font-black text-[#176b4d]">
                      {accessibilityMode ? 'Accessibility Mode on' : 'Access guide'}
                    </div>
                    <p className="text-sm leading-5 mt-2">{accessProfile.summary}</p>
                  </div>
                  {activeNeeds.length > 0 && (
                    <div className="rounded-2xl bg-[#edf7f1] px-3 py-2 text-center shrink-0">
                      <div className="text-lg font-black text-[#176b4d]">{match}%</div>
                      <div className="text-[9px] uppercase tracking-wider font-black text-[#527263]">
                        venue match
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3" aria-label="Destination support summary">
                  {visibleNeedOptions.map((option) => {
                    const support = destinationSupport(d.slug, option.id);
                    const copy = supportCopy[support];
                    return (
                      <span
                        key={option.id}
                        className={`rounded-full px-2.5 py-1.5 text-[10px] font-bold ${copy.className}`}
                      >
                        {option.shortLabel}: {copy.label}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-3 rounded-xl bg-[#fff8e8] p-3 flex gap-2">
                  <CircleAlert
                    size={16}
                    className="text-[#8a630d] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-xs leading-5 text-[#6c531d]">{accessProfile.planningNote}</p>
                </div>
                <p className="text-[10px] muted mt-3">Evidence checked {accessProfile.checkedAt}</p>
              </div>

              <div className="grid gap-3 mt-3">
                {matchingPlaces.map((place) => (
                  <article key={place.name} className="soft-card p-4">
                    <div className="flex gap-2 items-start">
                      <MapPin
                        size={17}
                        className="text-[#176b4d] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-black">{place.name}</h3>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {visibleNeedOptions.map((option) => {
                            const copy = supportCopy[place.support[option.id]];
                            return (
                              <span
                                key={option.id}
                                className={`rounded-full px-2 py-1 text-[10px] font-bold ${copy.className}`}
                              >
                                {option.shortLabel}: {copy.label}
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
              </div>

              <p className="text-xs leading-5 muted mt-3">
                Features and services can change. Verify the exact venue, route and booking
                requirements directly before travelling.
              </p>
            </>
          ) : (
            <div className="soft-card p-5 mt-3 text-center">
              <div className="font-black">No venue evidence added yet</div>
              <p className="text-xs leading-5 muted mt-1">
                This does not mean the destination is inaccessible. Contact each venue directly.
              </p>
            </div>
          )}
        </section>

        <section className="mt-7">
          <h2 className="section-title">Season intelligence</h2>
          <div className="grid gap-3 mt-3">
            {d.seasons.map((season) => (
              <div className="card p-4" key={season.name}>
                <div className="flex justify-between">
                  <div>
                    <div className="font-black">{season.name} season</div>
                    <div className="text-xs muted mt-1">{season.months}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-sm">{season.price}</div>
                    <div className="text-[10px] muted">{season.crowd} crowd</div>
                  </div>
                </div>
                <div className="text-xs mt-3 flex items-center gap-2">
                  <CloudSun size={14} aria-hidden="true" />
                  {season.weather}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-7">
          <h2 className="section-title">Popular activities</h2>
          <div className="flex gap-2 flex-wrap mt-3">
            {d.activities.map((activity) => (
              <span className="chip" key={activity}>{activity}</span>
            ))}
          </div>
        </section>

        <section className="mt-7 grid grid-cols-2 gap-3">
          <div className="soft-card p-4">
            <h3 className="font-black">Don’t miss</h3>
            {d.attractions.map((attraction) => (
              <div key={attraction} className="flex gap-2 text-xs mt-3">
                <MapPin size={14} className="shrink-0" aria-hidden="true" />
                {attraction}
              </div>
            ))}
          </div>
          <div className="soft-card p-4">
            <h3 className="font-black">Eat this</h3>
            {d.foods.map((food) => (
              <div key={food} className="flex gap-2 text-xs mt-3">
                <Check size={14} className="shrink-0" aria-hidden="true" />
                {food}
              </div>
            ))}
          </div>
        </section>

        <div className="mt-7 card p-4 flex justify-between items-center">
          <div>
            <div className="text-xs muted">Approx. trip cost</div>
            <div className="font-black text-lg">{d.tripCost}</div>
          </div>
          <div className="text-right">
            <div className="text-xs muted">Best time</div>
            <div className="font-black">{d.bestTime}</div>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_1.6fr] gap-3 mt-5">
          <button type="button" onClick={() => toggleSaved(d.slug)} className="secondary">
            {saved ? 'Saved' : 'Save'}
          </button>
          <Link href={`/planner?destination=${encodeURIComponent(d.name)}`} className="primary text-center">
            Plan trip
          </Link>
        </div>
      </div>
    </div>
  );
}
