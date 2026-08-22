'use client';

import Link from 'next/link';
import { CalendarDays, Plus, Users } from 'lucide-react';
import { useRoamly } from '@/lib/store';
import { daysBetween, inr } from '@/lib/utils';

const groups = ['ongoing', 'upcoming', 'completed', 'cancelled'] as const;

export default function Trips() {
  const trips = useRoamly((state) => state.trips);

  return (
    <div className="page fade-in">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-black text-[#176b4d] uppercase tracking-[.16em]">
            My trips
          </div>
          <h1 className="text-3xl font-black mt-1">Your journeys</h1>
        </div>
        <Link
          href="/planner"
          aria-label="Plan a new trip"
          className="w-11 h-11 rounded-2xl bg-[#163d30] text-white grid place-items-center"
        >
          <Plus />
        </Link>
      </div>

      {groups.map((group) => {
        const list = trips.filter((trip) => trip.status === group);
        if (!list.length) return null;

        return (
          <section key={group} className="mt-7">
            <h2 className="section-title capitalize">{group}</h2>
            <div className="grid gap-4 mt-3">
              {list.map((trip) => {
                const isCancelled = trip.status === 'cancelled';
                const planned = trip.days
                  .flatMap((tripDay) => tripDay.activities)
                  .reduce((sum, activity) => sum + activity.cost, 0);

                return (
                  <Link
                    key={trip.id}
                    href={`/trip?id=${trip.id}`}
                    className={`card overflow-hidden ${isCancelled ? 'opacity-80' : ''}`}
                  >
                    <div className="relative h-44">
                      <img
                        src={trip.image}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      {isCancelled && (
                        <span className="absolute top-3 right-3 rounded-full bg-[#fff1f0] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#a63d36]">
                          Cancelled
                        </span>
                      )}
                      <div className="absolute left-4 right-4 bottom-4 text-white">
                        <div className="text-2xl font-black">{trip.name}</div>
                        <div className="text-xs text-white/80">{trip.destination}</div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <div className="muted">Duration</div>
                          <div className="font-black mt-1">
                            {daysBetween(trip.startDate, trip.endDate)} days
                          </div>
                        </div>
                        <div>
                          <div className="muted">Travellers</div>
                          <div className="font-black mt-1 flex items-center gap-1">
                            <Users size={13} />
                            {trip.travellers}
                          </div>
                        </div>
                        <div>
                          <div className="muted">Budget</div>
                          <div className="font-black mt-1">{inr(trip.budget)}</div>
                        </div>
                      </div>
                      <div className="mt-4 h-2 rounded-full bg-[#edf1ee] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${isCancelled ? 'bg-[#9aa8a1]' : 'bg-[#176b4d]'}`}
                          style={{ width: `${Math.min(100, (planned / trip.budget) * 100)}%` }}
                        />
                      </div>
                      <div className="mt-2 text-[10px] muted flex items-center gap-1">
                        <CalendarDays size={12} />
                        {trip.startDate} → {trip.endDate}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
