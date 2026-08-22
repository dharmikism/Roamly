'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  BarChart3,
  CalendarDays,
  Check,
  ClipboardCheck,
  ChevronDown,
  ChevronUp,
  Clock3,
  Edit3,
  IndianRupee,
  MapPin,
  MoveHorizontal,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useRoamly } from '@/lib/store';
import { Activity, ChecklistCategory } from '@/lib/types';
import { inr, uid } from '@/lib/utils';
import RouteMap from '@/components/RouteMap';
import ProgressRing from '@/components/ProgressRing';

const empty: Activity = {
  id: '',
  title: '',
  time: '10:00',
  location: '',
  cost: 0,
  notes: '',
  lat: 17.385,
  lng: 78.4867,
  category: 'Activity',
};

const categories = [
  ['Transport', 0.15],
  ['Stay', 0.32],
  ['Food', 0.22],
  ['Activities', 0.18],
  ['Shopping', 0.08],
  ['Miscellaneous', 0.05],
] as const;

const checklistCategories: ChecklistCategory[] = [
  'Entry documents',
  'Money & payments',
  'Insurance',
  'Connectivity',
  'Arrival & transport',
  'Health & safety',
  'Accessibility',
  'My items',
];

export default function TripPage() {
  const router = useRouter();
  const trips = useRoamly((state) => state.trips);
  const cancelTrip = useRoamly((state) => state.cancelTrip);
  const deleteActivity = useRoamly((state) => state.deleteActivity);
  const upsertActivity = useRoamly((state) => state.upsertActivity);
  const reorderActivity = useRoamly((state) => state.reorderActivity);
  const moveActivity = useRoamly((state) => state.moveActivity);
  const setActualSpend = useRoamly((state) => state.setActualSpend);
  const toggleChecklistItem = useRoamly((state) => state.toggleChecklistItem);
  const addChecklistItem = useRoamly((state) => state.addChecklistItem);
  const removeChecklistItem = useRoamly((state) => state.removeChecklistItem);
  const [id, setId] = useState('');
  const [tab, setTab] = useState<'itinerary' | 'budget' | 'checklist'>('itinerary');
  const [day, setDay] = useState(1);
  const [sheet, setSheet] = useState<{ day: number; activity: Activity } | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [customChecklistItem, setCustomChecklistItem] = useState('');

  useEffect(() => {
    setId(new URLSearchParams(window.location.search).get('id') || trips[0]?.id || '');
  }, [trips.length]);

  useEffect(() => {
    if (!cancelOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setCancelOpen(false);
    }

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [cancelOpen]);

  const trip = trips.find((candidate) => candidate.id === id) || trips[0];

  useEffect(() => {
    if (!trip?.isInternational && tab === 'checklist') setTab('itinerary');
  }, [tab, trip?.id, trip?.isInternational]);

  const planned = useMemo(
    () =>
      trip?.days
        .flatMap((tripDay) => tripDay.activities)
        .reduce((sum, activity) => sum + activity.cost, 0) || 0,
    [trip],
  );

  if (!trip) return <div className="page">No trip found.</div>;

  const current = trip.days.find((tripDay) => tripDay.day === day) || trip.days[0];
  const isCancelled = trip.status === 'cancelled';
  const canCancel = trip.status === 'upcoming' || trip.status === 'ongoing';
  const checklist = trip.checklist ?? [];
  const completedChecklistItems = checklist.filter((item) => item.completed).length;
  const checklistProgress = checklist.length
    ? Math.round((completedChecklistItems / checklist.length) * 100)
    : 0;

  function save(event: FormEvent) {
    event.preventDefault();
    if (!sheet || isCancelled) return;

    upsertActivity(trip.id, sheet.day, {
      ...sheet.activity,
      id: sheet.activity.id || uid(),
    });
    setSheet(null);
  }

  function confirmCancellation() {
    cancelTrip(trip.id);
    setCancelOpen(false);
    router.replace('/trips');
  }

  function submitChecklistItem(event: FormEvent) {
    event.preventDefault();
    const label = customChecklistItem.trim();
    if (!label || isCancelled) return;

    addChecklistItem(trip.id, label);
    setCustomChecklistItem('');
  }

  return (
    <div className="fade-in">
      <div className="relative h-64">
        <img src={trip.image} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/25" />
        <Link
          href="/trips"
          aria-label="Back to trips"
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/92 grid place-items-center"
        >
          <ArrowLeft size={19} />
        </Link>
        <div className="absolute left-5 right-5 bottom-5 text-white">
          <div className="text-[10px] font-black uppercase tracking-[.16em] text-white/70">
            {trip.status}
          </div>
          <h1 className="text-3xl font-black">{trip.name}</h1>
          <div className="flex gap-4 mt-2 text-xs text-white/85">
            <span className="flex items-center gap-1">
              <CalendarDays size={13} />
              {trip.startDate} → {trip.endDate}
            </span>
            <span className="flex items-center gap-1">
              <Users size={13} />
              {trip.travellers}
            </span>
          </div>
        </div>
      </div>

      <div className="page">
        {isCancelled && (
          <div
            role="status"
            className="mb-5 flex gap-3 rounded-2xl border border-[#f0cbc8] bg-[#fff5f4] p-4 text-[#7f312c]"
          >
            <Ban className="mt-0.5 shrink-0" size={20} aria-hidden="true" />
            <div>
              <div className="text-sm font-black">This trip is cancelled</div>
              <p className="mt-1 text-xs text-[#8d5753]">
                Its itinerary is saved for reference, but editing is turned off.
              </p>
            </div>
          </div>
        )}

        <div
          className={`grid ${trip.isInternational ? 'grid-cols-3' : 'grid-cols-2'} p-1 bg-[#eef2ef] rounded-2xl`}
          role="tablist"
          aria-label="Trip details"
        >
          <button
            type="button"
            onClick={() => setTab('itinerary')}
            role="tab"
            aria-selected={tab === 'itinerary'}
            className={`py-2.5 rounded-xl text-sm font-black ${
              tab === 'itinerary' ? 'bg-white shadow-sm' : ''
            }`}
          >
            Itinerary
          </button>
          <button
            type="button"
            onClick={() => setTab('budget')}
            role="tab"
            aria-selected={tab === 'budget'}
            className={`py-2.5 rounded-xl text-sm font-black ${
              tab === 'budget' ? 'bg-white shadow-sm' : ''
            }`}
          >
            Budget
          </button>
          {trip.isInternational && (
            <button
              type="button"
              onClick={() => setTab('checklist')}
              role="tab"
              aria-selected={tab === 'checklist'}
              className={`py-2.5 rounded-xl text-sm font-black ${
                tab === 'checklist' ? 'bg-white shadow-sm' : ''
              }`}
            >
              Checklist
            </button>
          )}
        </div>

        {tab === 'itinerary' ? (
          <>
            <div className="flex gap-2 overflow-x-auto hide-scrollbar mt-5 pb-1">
              {trip.days.map((tripDay) => (
                <button
                  type="button"
                  key={tripDay.day}
                  onClick={() => setDay(tripDay.day)}
                  className={`min-w-[74px] p-3 rounded-2xl text-left border ${
                    day === tripDay.day
                      ? 'bg-[#163d30] text-white border-[#163d30]'
                      : 'bg-white border-[#e3e9e5]'
                  }`}
                >
                  <div className="text-[10px] opacity-70">Day</div>
                  <div className="font-black text-lg">{tripDay.day}</div>
                  <div className="text-[9px] opacity-65">{tripDay.date.slice(5)}</div>
                </button>
              ))}
            </div>

            <div className="flex items-end justify-between mt-6">
              <div>
                <div className="text-xs muted">{current.date}</div>
                <h2 className="section-title mt-1">Day {current.day} plan</h2>
              </div>
              {!isCancelled && (
                <button
                  type="button"
                  onClick={() =>
                    setSheet({ day: current.day, activity: { ...empty } })
                  }
                  className="secondary flex gap-1 items-center text-sm"
                >
                  <Plus size={16} />
                  Add
                </button>
              )}
            </div>

            <div className="mt-3 grid gap-3">
              {current.activities.map((activity, index) => (
                <div key={activity.id} className="card p-4">
                  <div className="flex gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#eef6f1] grid place-items-center font-black text-[#176b4d]">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <h3 className="font-black">{activity.title}</h3>
                        {!isCancelled && (
                          <button
                            type="button"
                            aria-label={`Edit ${activity.title}`}
                            onClick={() =>
                              setSheet({
                                day: current.day,
                                activity: { ...activity },
                              })
                            }
                          >
                            <Edit3 size={16} className="muted" />
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] muted mt-1">
                        <span className="flex gap-1 items-center">
                          <Clock3 size={12} />
                          {activity.time}
                        </span>
                        <span className="flex gap-1 items-center">
                          <MapPin size={12} />
                          {activity.location}
                        </span>
                        <span className="flex gap-1 items-center">
                          <IndianRupee size={12} />
                          {inr(activity.cost)}
                        </span>
                      </div>
                      {activity.notes && (
                        <p className="text-xs mt-2 text-[#56675f]">{activity.notes}</p>
                      )}
                    </div>
                  </div>

                  {!isCancelled && (
                    <div className="flex justify-end gap-1 mt-3 border-t border-[#edf0ee] pt-2">
                      <button
                        type="button"
                        aria-label={`Move ${activity.title} earlier`}
                        disabled={index === 0}
                        onClick={() =>
                          reorderActivity(trip.id, current.day, activity.id, -1)
                        }
                        className="w-8 h-8 grid place-items-center rounded-lg bg-[#f4f7f5] disabled:opacity-30"
                      >
                        <ChevronUp size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${activity.title} later`}
                        disabled={index === current.activities.length - 1}
                        onClick={() =>
                          reorderActivity(trip.id, current.day, activity.id, 1)
                        }
                        className="w-8 h-8 grid place-items-center rounded-lg bg-[#f4f7f5] disabled:opacity-30"
                      >
                        <ChevronDown size={15} />
                      </button>
                      {trip.days.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            moveActivity(
                              trip.id,
                              current.day,
                              current.day === trip.days.length
                                ? current.day - 1
                                : current.day + 1,
                              activity.id,
                            )
                          }
                          className="h-8 px-2 rounded-lg bg-[#f4f7f5] text-[10px] font-black flex items-center gap-1"
                        >
                          <MoveHorizontal size={14} />
                          Move
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Delete ${activity.title}`}
                        onClick={() =>
                          deleteActivity(trip.id, current.day, activity.id)
                        }
                        className="w-8 h-8 grid place-items-center rounded-lg bg-[#fff1f0] text-[#b64b43]"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6">
              <h2 className="section-title mb-3">Route map</h2>
              <RouteMap day={current} />
            </div>
          </>
        ) : tab === 'budget' ? (
          <>
            <div className="mt-6 card p-5">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-xs muted">Trip budget</div>
                  <div className="text-3xl font-black mt-1">{inr(trip.budget)}</div>
                </div>
                <ProgressRing value={(planned / trip.budget) * 100} label="planned" />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-5 text-center">
                <div className="soft-card p-3">
                  <div className="text-[10px] muted">Planned</div>
                  <div className="font-black text-sm mt-1">{inr(planned)}</div>
                </div>
                <div className="soft-card p-3">
                  <div className="text-[10px] muted">Actual</div>
                  <div className="font-black text-sm mt-1">{inr(trip.actualSpend)}</div>
                </div>
                <div className="soft-card p-3">
                  <div className="text-[10px] muted">Remaining</div>
                  <div className="font-black text-sm mt-1">
                    {inr(Math.max(0, trip.budget - trip.actualSpend))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="section-title">Planned spend</h2>
              <div className="card p-4 mt-3 grid gap-4">
                {categories.map(([name, percentage]) => {
                  const amount = Math.round(planned * percentage);
                  return (
                    <div key={name}>
                      <div className="flex justify-between text-xs">
                        <span className="font-bold">{name}</span>
                        <span className="muted">{inr(amount)}</span>
                      </div>
                      <div className="h-2 bg-[#edf1ee] rounded-full mt-2 overflow-hidden">
                        <div
                          className="h-full bg-[#176b4d] rounded-full"
                          style={{ width: `${percentage * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 card p-4">
              <label className="text-xs font-black" htmlFor="actual-spend">
                Actual spend so far
              </label>
              <input
                id="actual-spend"
                className="input mt-2 disabled:cursor-not-allowed disabled:opacity-60"
                type="number"
                value={trip.actualSpend}
                disabled={isCancelled}
                onChange={(event) =>
                  setActualSpend(trip.id, Math.max(0, +event.target.value))
                }
              />
              <p className="text-[10px] muted mt-2">
                {isCancelled
                  ? 'Cancelled trips are read-only.'
                  : 'Stored locally on this device and survives app restarts.'}
              </p>
            </div>

            <Link
              href="/analytics"
              className="secondary mt-4 flex justify-center gap-2 items-center"
            >
              <BarChart3 size={17} />
              View all travel analytics
            </Link>
          </>
        ) : (
          <div className="mt-6">
            <div className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#eef6f1] text-[#176b4d]">
                    <ClipboardCheck size={21} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="section-title">International checklist</h2>
                    <p className="mt-1 text-xs muted">
                      {completedChecklistItems} of {checklist.length} complete
                    </p>
                  </div>
                </div>
                <div className="text-lg font-black text-[#176b4d]">
                  {checklistProgress}%
                </div>
              </div>
              <div
                className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#e8eeea]"
                role="progressbar"
                aria-label="Checklist progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={checklistProgress}
              >
                <div
                  className="h-full rounded-full bg-[#176b4d] transition-[width]"
                  style={{ width: `${checklistProgress}%` }}
                />
              </div>
              {isCancelled && (
                <p className="mt-3 text-xs text-[#8d5753]">
                  Cancelled trips are read-only.
                </p>
              )}
            </div>

            {checklist.length ? (
              <div className="mt-5 grid gap-5">
                {checklistCategories.map((category, categoryIndex) => {
                  const items = checklist.filter((item) => item.category === category);
                  if (!items.length) return null;
                  const headingId = `checklist-group-${categoryIndex}`;

                  return (
                    <section key={category} aria-labelledby={headingId}>
                      <h3
                        id={headingId}
                        className="mb-2 text-xs font-black uppercase tracking-[.08em] text-[#627169]"
                      >
                        {category}
                      </h3>
                      <div className="card divide-y divide-[#edf0ee] overflow-hidden">
                        {items.map((item) => (
                          <div key={item.id} className="flex items-center gap-2 p-4">
                            <label
                              className={`flex min-w-0 flex-1 items-start gap-3 ${
                                isCancelled ? 'cursor-default' : 'cursor-pointer'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={item.completed}
                                disabled={isCancelled}
                                onChange={() => toggleChecklistItem(trip.id, item.id)}
                                className="mt-0.5 h-5 w-5 shrink-0 accent-[#176b4d]"
                              />
                              <span
                                className={`text-sm leading-5 ${
                                  item.completed
                                    ? 'text-[#76827c] line-through'
                                    : 'font-bold text-[#26352f]'
                                }`}
                              >
                                {item.label}
                              </span>
                            </label>
                            {!isCancelled && (
                              <button
                                type="button"
                                aria-label={`Delete checklist item: ${item.label}`}
                                onClick={() => removeChecklistItem(trip.id, item.id)}
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[#a94a43] hover:bg-[#fff1f0]"
                              >
                                <Trash2 size={16} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="soft-card mt-5 p-5 text-center">
                <Check className="mx-auto text-[#176b4d]" size={24} aria-hidden="true" />
                <p className="mt-2 text-sm font-black">Your checklist is empty</p>
                <p className="mt-1 text-xs muted">
                  {isCancelled
                    ? 'No checklist items were saved for this trip.'
                    : 'Add anything you want to remember below.'}
                </p>
              </div>
            )}

            {!isCancelled && (
              <form onSubmit={submitChecklistItem} className="card mt-5 p-4">
                <label htmlFor="custom-checklist-item" className="text-xs font-black">
                  Add your own item
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="custom-checklist-item"
                    className="input min-w-0 flex-1"
                    value={customChecklistItem}
                    maxLength={120}
                    onChange={(event) => setCustomChecklistItem(event.target.value)}
                    placeholder="e.g. Download offline maps"
                  />
                  <button
                    type="submit"
                    disabled={!customChecklistItem.trim()}
                    className="primary flex shrink-0 items-center gap-1 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus size={16} aria-hidden="true" />
                    Add
                  </button>
                </div>
              </form>
            )}

            <div className="mt-5 flex gap-3 rounded-2xl border border-[#e4e9e6] bg-[#f7f9f8] p-4">
              <AlertTriangle className="mt-0.5 shrink-0 text-[#8b6b22]" size={18} aria-hidden="true" />
              <p className="text-xs leading-5 text-[#5b6862]">
                Requirements vary by destination and traveller. Check official sources and
                your travel providers before you go.
              </p>
            </div>
          </div>
        )}

        {canCancel && (
          <div className="mt-7 border-t border-[#e7ece9] pt-6 text-center">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setCancelOpen(true)}
              className="w-full rounded-2xl border border-[#e5a7a2] bg-[#fff7f6] px-4 py-3 font-black text-[#a23f38] flex items-center justify-center gap-2"
            >
              <Ban size={18} />
              Cancel trip
            </button>
            <p className="mt-2 text-[10px] muted">
              Your itinerary will be kept in Roamly for reference.
            </p>
          </div>
        )}
      </div>

      {sheet && !isCancelled && (
        <div className="fixed inset-0 z-50 bg-black/35 flex items-end justify-center">
          <form
            onSubmit={save}
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-sheet-title"
            className="w-full max-w-[520px] bg-white rounded-t-[28px] p-5 max-h-[84dvh] overflow-y-auto float-in"
          >
            <div className="flex justify-between items-center">
              <div>
                <div className="text-xs muted">Day {sheet.day}</div>
                <h2 id="activity-sheet-title" className="text-xl font-black">
                  {sheet.activity.id ? 'Edit activity' : 'Add activity'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close activity editor"
                onClick={() => setSheet(null)}
                className="w-10 h-10 rounded-full bg-[#f2f5f3] grid place-items-center"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-3 mt-5">
              <input
                required
                className="input"
                placeholder="Activity name"
                value={sheet.activity.title}
                onChange={(event) =>
                  setSheet({
                    ...sheet,
                    activity: { ...sheet.activity, title: event.target.value },
                  })
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  className="input"
                  type="time"
                  aria-label="Activity time"
                  value={sheet.activity.time}
                  onChange={(event) =>
                    setSheet({
                      ...sheet,
                      activity: { ...sheet.activity, time: event.target.value },
                    })
                  }
                />
                <input
                  className="input"
                  type="number"
                  min="0"
                  aria-label="Activity cost"
                  placeholder="Cost ₹"
                  value={sheet.activity.cost}
                  onChange={(event) =>
                    setSheet({
                      ...sheet,
                      activity: { ...sheet.activity, cost: +event.target.value },
                    })
                  }
                />
              </div>
              <input
                className="input"
                placeholder="Location"
                value={sheet.activity.location}
                onChange={(event) =>
                  setSheet({
                    ...sheet,
                    activity: { ...sheet.activity, location: event.target.value },
                  })
                }
              />
              <textarea
                className="input min-h-20 resize-none"
                placeholder="Notes"
                value={sheet.activity.notes}
                onChange={(event) =>
                  setSheet({
                    ...sheet,
                    activity: { ...sheet.activity, notes: event.target.value },
                  })
                }
              />
              <details className="soft-card p-3">
                <summary className="font-black text-xs cursor-pointer">
                  Map coordinates
                </summary>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <input
                    className="input"
                    type="number"
                    step="any"
                    aria-label="Latitude"
                    value={sheet.activity.lat}
                    onChange={(event) =>
                      setSheet({
                        ...sheet,
                        activity: { ...sheet.activity, lat: +event.target.value },
                      })
                    }
                  />
                  <input
                    className="input"
                    type="number"
                    step="any"
                    aria-label="Longitude"
                    value={sheet.activity.lng}
                    onChange={(event) =>
                      setSheet({
                        ...sheet,
                        activity: { ...sheet.activity, lng: +event.target.value },
                      })
                    }
                  />
                </div>
              </details>
            </div>
            <button className="primary w-full mt-5">Save activity</button>
          </form>
        </div>
      )}

      {cancelOpen && canCancel && (
        <div
          className="fixed inset-0 z-[60] bg-black/45 flex items-end justify-center"
          role="presentation"
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) setCancelOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-trip-title"
            aria-describedby="cancel-trip-description"
            className="w-full max-w-[520px] rounded-t-[28px] bg-white p-5 pb-[max(20px,env(safe-area-inset-bottom))] float-in"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="w-11 h-11 shrink-0 rounded-2xl bg-[#fff1f0] text-[#a23f38] grid place-items-center">
                <AlertTriangle size={22} aria-hidden="true" />
              </div>
              <button
                type="button"
                aria-label="Close cancellation confirmation"
                onClick={() => setCancelOpen(false)}
                className="w-10 h-10 shrink-0 rounded-full bg-[#f2f5f3] grid place-items-center"
              >
                <X size={18} />
              </button>
            </div>
            <h2 id="cancel-trip-title" className="mt-4 text-2xl font-black">
              Cancel this trip?
            </h2>
            <p id="cancel-trip-description" className="mt-2 text-sm leading-6 text-[#596861]">
              This only marks the trip as cancelled in Roamly. It does not cancel flights,
              hotels, activities, or any other external bookings.
            </p>
            <div className="mt-5 grid gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setCancelOpen(false)}
                className="secondary w-full"
              >
                Keep trip
              </button>
              <button
                type="button"
                onClick={confirmCancellation}
                className="w-full rounded-2xl bg-[#a23f38] px-4 py-3 font-black text-white"
              >
                Yes, cancel trip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
