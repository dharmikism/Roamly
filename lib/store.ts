'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { AccessNeed, Activity, Trip } from './types';
import { extraSeedTrips, seedTrip } from './data';
import { ROAMLY_STORAGE_KEY, roamlyDatabaseStorage } from './database';
import { uid } from './utils';

export type CloudStateSnapshot = {
  trips: Trip[];
  saved: string[];
  accessibilityMode: boolean;
  accessNeeds: AccessNeed[];
  updatedAt: string;
};

type State = CloudStateSnapshot & {
  toggleSaved: (slug: string) => void;
  addTrip: (trip: Trip) => void;
  updateTrip: (trip: Trip) => void;
  cancelTrip: (tripId: string) => void;
  setAccessibilityMode: (enabled: boolean) => void;
  toggleAccessNeed: (need: AccessNeed) => void;
  toggleChecklistItem: (tripId: string, itemId: string) => void;
  addChecklistItem: (tripId: string, label: string) => void;
  removeChecklistItem: (tripId: string, itemId: string) => void;
  deleteActivity: (tripId: string, day: number, id: string) => void;
  upsertActivity: (tripId: string, day: number, activity: Activity) => void;
  reorderActivity: (tripId: string, day: number, id: string, dir: -1 | 1) => void;
  moveActivity: (tripId: string, fromDay: number, toDay: number, id: string) => void;
  setActualSpend: (tripId: string, value: number) => void;
  replaceCloudState: (snapshot: CloudStateSnapshot) => void;
  resetLocalState: () => void;
};

export const useRoamly = create<State>()(
  persist(
    (set) => {
      const update = (partial: Partial<State> | ((state: State) => Partial<State>)) =>
        set((state) => ({
          ...(typeof partial === 'function' ? partial(state) : partial),
          updatedAt: new Date().toISOString(),
        }));

      return {
      trips: [seedTrip, ...extraSeedTrips],
      saved: ['bali', 'jaipur'],
      accessibilityMode: false,
      accessNeeds: [],
      updatedAt: '2026-08-22T00:00:00.000Z',
      toggleSaved: (slug) =>
        update((state) => ({
          saved: state.saved.includes(slug)
            ? state.saved.filter((savedSlug) => savedSlug !== slug)
            : [...state.saved, slug],
        })),
      addTrip: (trip) => update((state) => ({ trips: [trip, ...state.trips] })),
      updateTrip: (trip) =>
        update((state) => ({
          trips: state.trips.map((existing) => (existing.id === trip.id ? trip : existing)),
        })),
      cancelTrip: (tripId) =>
        update((state) => ({
          trips: state.trips.map((trip) =>
            trip.id === tripId ? { ...trip, status: 'cancelled' } : trip,
          ),
        })),
      setAccessibilityMode: (enabled) => update({ accessibilityMode: enabled }),
      toggleAccessNeed: (need) =>
        update((state) => ({
          accessNeeds: state.accessNeeds.includes(need)
            ? state.accessNeeds.filter((selected) => selected !== need)
            : [...state.accessNeeds, need],
        })),
      toggleChecklistItem: (tripId, itemId) =>
        update((state) => ({
          trips: state.trips.map((trip) =>
            trip.id !== tripId
              ? trip
              : {
                  ...trip,
                  checklist: (trip.checklist ?? []).map((item) =>
                    item.id === itemId ? { ...item, completed: !item.completed } : item,
                  ),
                },
          ),
        })),
      addChecklistItem: (tripId, label) => {
        const cleanLabel = label.trim();
        if (!cleanLabel) return;
        update((state) => ({
          trips: state.trips.map((trip) =>
            trip.id !== tripId
              ? trip
              : {
                  ...trip,
                  checklist: [
                    ...(trip.checklist ?? []),
                    {
                      id: `custom-${uid()}`,
                      label: cleanLabel,
                      category: 'My items',
                      completed: false,
                    },
                  ],
                },
          ),
        }));
      },
      removeChecklistItem: (tripId, itemId) =>
        update((state) => ({
          trips: state.trips.map((trip) =>
            trip.id !== tripId
              ? trip
              : {
                  ...trip,
                  checklist: (trip.checklist ?? []).filter((item) => item.id !== itemId),
                },
          ),
        })),
      deleteActivity: (tripId, day, id) =>
        update((state) => ({
          trips: state.trips.map((trip) =>
            trip.id !== tripId
              ? trip
              : {
                  ...trip,
                  days: trip.days.map((tripDay) =>
                    tripDay.day !== day
                      ? tripDay
                      : {
                          ...tripDay,
                          activities: tripDay.activities.filter((activity) => activity.id !== id),
                        },
                  ),
                },
          ),
        })),
      upsertActivity: (tripId, day, activity) =>
        update((state) => ({
          trips: state.trips.map((trip) =>
            trip.id !== tripId
              ? trip
              : {
                  ...trip,
                  days: trip.days.map((tripDay) => {
                    if (tripDay.day !== day) return tripDay;
                    const exists = tripDay.activities.some(
                      (existing) => existing.id === activity.id,
                    );
                    return {
                      ...tripDay,
                      activities: exists
                        ? tripDay.activities.map((existing) =>
                            existing.id === activity.id ? activity : existing,
                          )
                        : [...tripDay.activities, { ...activity, id: activity.id || uid() }],
                    };
                  }),
                },
          ),
        })),
      reorderActivity: (tripId, day, id, direction) =>
        update((state) => ({
          trips: state.trips.map((trip) => {
            if (trip.id !== tripId) return trip;
            return {
              ...trip,
              days: trip.days.map((tripDay) => {
                if (tripDay.day !== day) return tripDay;
                const activities = [...tripDay.activities];
                const index = activities.findIndex((activity) => activity.id === id);
                const nextIndex = index + direction;
                if (index < 0 || nextIndex < 0 || nextIndex >= activities.length) return tripDay;
                [activities[index], activities[nextIndex]] = [
                  activities[nextIndex],
                  activities[index],
                ];
                return { ...tripDay, activities };
              }),
            };
          }),
        })),
      moveActivity: (tripId, fromDay, toDay, id) =>
        update((state) => ({
          trips: state.trips.map((trip) => {
            if (trip.id !== tripId) return trip;
            const source = trip.days.find((tripDay) => tripDay.day === fromDay);
            const activity = source?.activities.find((candidate) => candidate.id === id);
            if (!activity) return trip;
            return {
              ...trip,
              days: trip.days.map((tripDay) =>
                tripDay.day === fromDay
                  ? {
                      ...tripDay,
                      activities: tripDay.activities.filter((candidate) => candidate.id !== id),
                    }
                  : tripDay.day === toDay
                    ? { ...tripDay, activities: [...tripDay.activities, activity] }
                    : tripDay,
              ),
            };
          }),
        })),
      setActualSpend: (tripId, value) =>
        update((state) => ({
          trips: state.trips.map((trip) =>
            trip.id === tripId ? { ...trip, actualSpend: value } : trip,
          ),
        })),
      replaceCloudState: (snapshot) => set(snapshot),
      resetLocalState: () => set({
        trips: [seedTrip, ...extraSeedTrips],
        saved: ['bali', 'jaipur'],
        accessibilityMode: false,
        accessNeeds: [],
        updatedAt: new Date().toISOString(),
      }),
      };
    },
    {
      name: ROAMLY_STORAGE_KEY,
      storage: createJSONStorage(() => roamlyDatabaseStorage),
    },
  ),
);
