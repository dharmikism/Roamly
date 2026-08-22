'use client';

import Link from 'next/link';
import { Accessibility, Bookmark, IndianRupee, Star, Users } from 'lucide-react';
import { type Destination } from '@/lib/types';
import {
  accessibilityBySlug,
  accessibilityMatch,
  accessibilityScore,
  accessNeedOptions,
} from '@/lib/accessibility';
import { inr } from '@/lib/utils';
import { useRoamly } from '@/lib/store';

export default function DestinationCard({
  d,
  compact = false,
}: {
  d: Destination;
  compact?: boolean;
}) {
  const saved = useRoamly((state) => state.saved.includes(d.slug));
  const toggleSaved = useRoamly((state) => state.toggleSaved);
  const accessibilityMode = useRoamly((state) => state.accessibilityMode);
  const accessNeeds = useRoamly((state) => state.accessNeeds);
  const hasAccessGuide = Boolean(accessibilityBySlug[d.slug]);
  const match = accessibilityMatch(d.slug, accessNeeds);
  const selectedNeedOptions = accessNeedOptions.filter((option) =>
    accessNeeds.includes(option.id),
  );

  return (
    <article className={`card overflow-hidden ${compact ? 'min-w-[260px] w-[260px]' : ''}`}>
      <div className="relative h-40">
        <Link href={`/destination/${d.slug}`} aria-label={`View ${d.name} destination guide`}>
          <img
            src={d.image}
            alt={`${d.name}, ${d.country}`}
            className="w-full h-full object-cover"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleSaved(d.slug)}
          aria-label={saved ? `Remove ${d.name} from saved destinations` : `Save ${d.name}`}
          className="absolute top-3 right-3 w-9 h-9 grid place-items-center rounded-full bg-white/92 shadow"
        >
          <Bookmark
            size={18}
            fill={saved ? '#176b4d' : 'none'}
            color={saved ? '#176b4d' : '#263b32'}
            aria-hidden="true"
          />
        </button>
        <div className="absolute left-3 bottom-3 px-2.5 py-1 rounded-full bg-black/55 text-white text-[11px] font-bold backdrop-blur">
          {d.category}
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-lg">{d.name}</h3>
            <p className="text-xs muted">{d.country}</p>
          </div>
          <div className="flex items-center gap-1 text-sm font-bold" aria-label={`${d.rating} star rating`}>
            <Star size={14} fill="#f5ad2c" color="#f5ad2c" aria-hidden="true" />
            {d.rating}
          </div>
        </div>
        <div className="text-xs muted mt-3">
          Best time · <b className="text-[#34473e]">{d.bestTime}</b>
        </div>
        <div className="flex gap-3 mt-2 text-xs muted">
          <span className="flex gap-1 items-center">
            <IndianRupee size={13} aria-hidden="true" />
            {inr(d.dailyBudget)}/day
          </span>
          <span className="flex gap-1 items-center">
            <Users size={13} aria-hidden="true" />
            {d.crowd} crowd
          </span>
        </div>

        {accessibilityMode && (
          <section
            className="mt-3 rounded-xl border border-[#d6eade] bg-[#f0f8f3] p-3"
            aria-label={`Accessibility information for ${d.name}`}
          >
            <div className="flex items-center gap-2">
              <Accessibility size={16} className="text-[#176b4d]" aria-hidden="true" />
              <div className="text-[10px] uppercase tracking-wider font-black text-[#176b4d] flex-1">
                Accessibility estimate
              </div>
              {accessNeeds.length > 0 && (
                <div className="text-sm font-black text-[#176b4d]">{match}%</div>
              )}
            </div>
            {selectedNeedOptions.length > 0 ? (
              <div className="flex gap-1.5 flex-wrap mt-2">
                {selectedNeedOptions.map((option) => {
                  return (
                    <span
                      key={option.id}
                      className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-[#176b4d]"
                    >
                      {option.shortLabel}: {accessibilityScore(d.slug, option.id)}%
                    </span>
                  );
                })}
              </div>
            ) : (
              <Link
                href="/accessibility"
                className="text-xs font-bold text-[#176b4d] inline-block mt-2"
              >
                Choose your access needs →
              </Link>
            )}
            <p className="text-[10px] leading-4 text-[#61776d] mt-2">
              Demo estimate{hasAccessGuide ? ' · venue evidence available' : ''} · verify before booking
            </p>
          </section>
        )}

        <div className="mt-3 bg-[#edf7f1] rounded-xl p-2.5">
          <div className="text-[10px] uppercase tracking-wider font-black text-[#176b4d]">
            Smart Visit Window
          </div>
          <div className="text-sm font-extrabold mt-0.5">{d.smartWindow}</div>
        </div>
      </div>
    </article>
  );
}
