'use client';

import Link from 'next/link';
import { ArrowLeft, CalendarRange, Luggage, MapPinned, Sparkles } from 'lucide-react';
import { useRoamly } from '@/lib/store';
import { daysBetween, inr } from '@/lib/utils';

export default function Analytics() {
  const trips = useRoamly((state) => state.trips);
  const activeTrips = trips.filter((trip) => trip.status !== 'cancelled');
  const allActivities = activeTrips.flatMap((trip) =>
    trip.days.flatMap((tripDay) => tripDay.activities),
  );
  const totalDays = activeTrips.reduce(
    (sum, trip) => sum + daysBetween(trip.startDate, trip.endDate),
    0,
  );
  const spend = allActivities.reduce((sum, activity) => sum + activity.cost, 0);
  const categories = Object.entries(
    allActivities.reduce<Record<string, number>>(
      (counts, activity) => ({
        ...counts,
        [activity.category]: (counts[activity.category] || 0) + 1,
      }),
      {},
    ),
  ).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...categories.map(([, count]) => count));
  const averageDays = activeTrips.length ? totalDays / activeTrips.length : 0;
  const interests = Object.entries(
    activeTrips
      .flatMap((trip) => trip.interests)
      .reduce<Record<string, number>>(
        (counts, interest) => ({
          ...counts,
          [interest]: (counts[interest] || 0) + 1,
        }),
        {},
      ),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="page fade-in">
      <div className="flex items-center gap-3">
        <Link
          href="/profile"
          aria-label="Back to profile"
          className="w-10 h-10 rounded-full bg-[#f0f4f1] grid place-items-center"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <div className="text-xs font-black uppercase tracking-[.16em] text-[#176b4d]">
            Insights
          </div>
          <h1 className="text-2xl font-black">Travel analytics</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-6">
        <div className="card p-4">
          <Luggage size={20} />
          <div className="text-3xl font-black mt-5">{activeTrips.length}</div>
          <div className="text-xs muted">Total trips</div>
        </div>
        <div className="card p-4">
          <CalendarRange size={20} />
          <div className="text-3xl font-black mt-5">{totalDays}</div>
          <div className="text-xs muted">Travel days</div>
        </div>
        <div className="card p-4">
          <MapPinned size={20} />
          <div className="text-3xl font-black mt-5">
            {new Set(activeTrips.map((trip) => trip.destination)).size}
          </div>
          <div className="text-xs muted">Places planned</div>
        </div>
        <div className="card p-4">
          <Sparkles size={20} />
          <div className="text-3xl font-black mt-5">{averageDays.toFixed(1)}</div>
          <div className="text-xs muted">Avg. trip days</div>
        </div>
      </div>

      <section className="mt-7">
        <h2 className="section-title">Activity distribution</h2>
        <div className="card p-4 mt-3 grid gap-4">
          {categories.slice(0, 7).map(([category, count]) => (
            <div key={category}>
              <div className="flex justify-between text-xs">
                <span className="font-bold">{category}</span>
                <span className="muted">{count}</span>
              </div>
              <div className="h-2 bg-[#edf1ee] rounded-full mt-2">
                <div
                  className="h-full bg-[#176b4d] rounded-full"
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-7">
        <h2 className="section-title">Spending overview</h2>
        <div className="card p-5 mt-3 flex items-center gap-5">
          <div
            className="w-28 h-28 rounded-full relative"
            style={{
              background:
                'conic-gradient(#176b4d 0 34%,#79a98e 34% 58%,#d2a45f 58% 76%,#a7b6ad 76% 100%)',
            }}
          >
            <div className="absolute inset-4 rounded-full bg-white grid place-items-center text-center">
              <div>
                <div className="font-black text-sm">{inr(spend)}</div>
                <div className="text-[9px] muted">planned</div>
              </div>
            </div>
          </div>
          <div className="text-xs grid gap-2">
            <div><b>34%</b> Stay</div>
            <div><b>24%</b> Food</div>
            <div><b>18%</b> Activities</div>
            <div><b>24%</b> Other</div>
          </div>
        </div>
      </section>

      <section className="mt-7">
        <h2 className="section-title">Most selected interests</h2>
        <div className="flex flex-wrap gap-2 mt-3">
          {interests.map(([interest, count], index) => (
            <span className={`chip ${index === 0 ? 'active' : ''}`} key={interest}>
              {interest} · {count}
            </span>
          ))}
        </div>
      </section>

      <div className="mt-7 soft-card p-4">
        <div className="text-[10px] uppercase tracking-wider font-black text-[#176b4d]">
          Database insight
        </div>
        <div className="font-black mt-1">
          Your travel profile gets smarter with every saved trip.
        </div>
        <p className="text-xs muted mt-2">
          Your device database works offline and is ready for a cloud-sync adapter later.
        </p>
      </div>
    </div>
  );
}
