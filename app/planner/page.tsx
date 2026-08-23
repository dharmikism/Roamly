'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  Check,
  Globe2,
  MapPin,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { destinations } from '@/lib/data';
import { accessibilityMatch, accessNeedOptions } from '@/lib/accessibility';
import { createInternationalChecklist } from '@/lib/checklist';
import { destinationCoordinates } from '@/lib/destinationMeta';
import { indiaPlaceMatch, indiaPlaces, indiaPlaceToDestination } from '@/lib/indiaPlaces';
import { Trip } from '@/lib/types';
import { useRoamly } from '@/lib/store';
import { uid } from '@/lib/utils';

const interests = [
  'Nature',
  'Beaches',
  'Adventure',
  'Food',
  'Nightlife',
  'History',
  'Shopping',
  'Culture',
  'Relaxation',
];
const travellerTypes = ['Solo', 'Couple', 'Friends', 'Family'];
const paces = ['Slow & relaxed', 'Balanced', 'Packed'];
const foods = ['Anything', 'Vegetarian', 'Vegan', 'Local food first', 'Halal friendly'];
const originCountries = Array.from(
  new Set(['India', ...destinations.map((destination) => destination.country)]),
).sort();

export default function Planner() {
  const router = useRouter();
  const addTrip = useRoamly((state) => state.addTrip);
  const accessibilityMode = useRoamly((state) => state.accessibilityMode);
  const accessNeeds = useRoamly((state) => state.accessNeeds);
  const [step, setStep] = useState(0);
  const [from, setFrom] = useState('Hyderabad');
  const [originCountry, setOriginCountry] = useState('India');
  const [destinationName, setDestinationName] = useState('Suggest somewhere');
  const [budget, setBudget] = useState(50000);
  const [start, setStart] = useState('2026-09-20');
  const [duration, setDuration] = useState(4);
  const [travellers, setTravellers] = useState(2);
  const [travellerType, setTravellerType] = useState('Friends');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Food', 'Nature']);
  const [pace, setPace] = useState('Balanced');
  const [food, setFood] = useState('Anything');
  const [adventure, setAdventure] = useState(50);
  const [extra, setExtra] = useState('Avoid very crowded places');
  const [result, setResult] = useState<(typeof destinations)[number] | null>(null);

  useEffect(() => {
    const setVoiceDestination = (value: string | null) => {
      if (value) {
        setDestinationName(value);
        setStep(0);
      }
    };
    setVoiceDestination(new URLSearchParams(window.location.search).get('destination'));
    const onVoiceDestination = (event: Event) => {
      setVoiceDestination((event as CustomEvent<string>).detail);
    };
    window.addEventListener('roamly:voice-destination', onVoiceDestination);
    return () => window.removeEventListener('roamly:voice-destination', onVoiceDestination);
  }, []);

  const selectedIndiaPlace = useMemo(
    () => destinationName.startsWith('india:')
      ? indiaPlaces.find((place) => place.id === destinationName.slice(6))
      : undefined,
    [destinationName],
  );

  const recommendation = useMemo(() => {
    if (selectedIndiaPlace) return indiaPlaceToDestination(selectedIndiaPlace);
    const exact = destinations.find(
      (destination) => destination.name.toLowerCase() === destinationName.toLowerCase(),
    );
    if (exact) return exact;

    const score = (destination: (typeof destinations)[number]) => {
      const searchText = `${destination.tags.join(' ')} ${destination.category}`.toLowerCase();
      const interestScore = selectedInterests.reduce(
        (sum, interest) => sum + (searchText.includes(interest.toLowerCase()) ? 2 : 0),
        0,
      );
      const budgetScore =
        destination.dailyBudget * duration * travellers <= budget ? 3 : 0;
      const crowdScore = destination.crowd === 'Medium' ? 1 : 0;
      const accessScore =
        accessibilityMode && accessNeeds.length
          ? Math.round(accessibilityMatch(destination.slug, accessNeeds) / 17)
          : 0;
      return interestScore + budgetScore + crowdScore + accessScore;
    };

    return [...destinations].sort((a, b) => score(b) - score(a))[0];
  }, [
    destinationName,
    selectedInterests,
    budget,
    duration,
    travellers,
    accessibilityMode,
    accessNeeds,
    selectedIndiaPlace,
  ]);

  function generate() {
    const destination = recommendation;
    if (!destination) return;

    setResult(destination);
    const startDate = new Date(`${start}T12:00:00`);
    const [latitude, longitude] = selectedIndiaPlace
      ? [selectedIndiaPlace.latitude, selectedIndiaPlace.longitude]
      : destinationCoordinates[destination.slug] ?? [20, 78];
    const pool = [
      ...destination.attractions,
      ...destination.activities,
      ...destination.foods.map((item) => `Try ${item}`),
    ];
    const activitiesPerDay = Math.min(4, Math.max(3, Math.ceil(pool.length / duration)));
    const days = Array.from({ length: duration }, (_, dayIndex) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + dayIndex);
      const activities = Array.from({ length: activitiesPerDay }, (_, activityIndex) => {
        const poolIndex = (dayIndex * 3 + activityIndex) % pool.length;
        return {
          id: uid(),
          title: pool[poolIndex],
          time: ['09:00', '12:30', '16:00', '19:30'][activityIndex] || '18:00',
          location: destination.name,
          cost: Math.round(destination.dailyBudget / [4, 3, 5, 3][activityIndex % 4]),
          notes:
            activityIndex === 0
              ? accessibilityMode && accessNeeds.length
                ? 'Accessibility-aware Roamly pick. Confirm current access details before booking.'
                : 'Roamly pick based on your preferences'
              : '',
          lat: latitude + dayIndex * 0.008 + activityIndex * 0.004,
          lng: longitude + activityIndex * 0.007 - dayIndex * 0.003,
          category:
            activityIndex === 3
              ? 'Food'
              : destination.tags[(dayIndex + activityIndex) % destination.tags.length] || 'Activity',
        };
      });
      return { day: dayIndex + 1, date: date.toISOString().slice(0, 10), activities };
    });

    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + duration - 1);
    const isInternational =
      originCountry.trim().toLowerCase() !== destination.country.trim().toLowerCase();
    const tripAccessNeeds = accessibilityMode ? accessNeeds : [];
    const trip: Trip = {
      id: `${destination.slug}-${uid()}`,
      name: `${destination.name} ${duration}-Day Escape`,
      destination: destination.name,
      origin: from.trim(),
      originCountry,
      destinationCountry: destination.country,
      isInternational,
      checklist: isInternational ? createInternationalChecklist(tripAccessNeeds) : [],
      accessibilityNeeds: tripAccessNeeds,
      startDate: start,
      endDate: endDate.toISOString().slice(0, 10),
      travellers,
      budget,
      actualSpend: 0,
      image: destination.image,
      status: 'upcoming',
      interests: selectedInterests,
      days,
    };

    addTrip(trip);
    setTimeout(() => router.push(`/trip?id=${trip.id}`), 650);
  }

  const canContinue =
    step === 0
      ? from.trim().length > 1 && Boolean(originCountry)
      : step === 1
        ? Number.isFinite(budget) && budget >= 1000
      : step === 2
        ? Boolean(start) && !Number.isNaN(new Date(`${start}T12:00:00`).getTime())
        : true;
  const match =
    accessibilityMode && accessNeeds.length
      ? selectedIndiaPlace
        ? indiaPlaceMatch(selectedIndiaPlace, accessNeeds)
        : accessibilityMatch(recommendation.slug, accessNeeds)
      : null;

  return (
    <div className="min-h-[calc(100dvh-86px)] bg-[#f7faf8] fade-in">
      <div className="page">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => (step ? setStep(step - 1) : router.back())}
            className="w-10 h-10 rounded-full bg-white border border-[#e5ebe7] grid place-items-center"
          >
            <ArrowLeft size={19} />
          </button>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-[.16em] font-black text-[#176b4d]">
              AI Travel Planner
            </div>
            <div className="text-xs font-bold muted">Step {Math.min(step + 1, 6)} of 6</div>
          </div>
          <div className="w-10" />
        </div>
        <div className="h-1.5 bg-[#e7ece9] rounded-full mt-5 overflow-hidden">
          <div
            className="h-full bg-[#176b4d] transition-all"
            style={{ width: `${Math.min(100, ((step + 1) / 6) * 100)}%` }}
          />
        </div>

        {step === 0 && (
          <section className="mt-8 float-in">
            <Sparkles size={32} className="text-[#176b4d]" />
            <h1 className="text-3xl font-black mt-3">Where should we take you?</h1>
            <p className="muted text-sm mt-2">Tell us where home is so Roamly can detect an international trip.</p>
            <label className="block mt-6">
              <span className="text-xs font-black">Starting city</span>
              <div className="input flex gap-2 items-center mt-2">
                <MapPin size={17} />
                <input
                  className="bg-transparent outline-none w-full"
                  value={from}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </div>
            </label>
            <label className="block mt-4">
              <span className="text-xs font-black">Home country</span>
              <div className="input flex gap-2 items-center mt-2">
                <Globe2 size={17} />
                <input
                  list="origin-country-options"
                  className="bg-transparent outline-none w-full"
                  value={originCountry}
                  onChange={(event) => setOriginCountry(event.target.value)}
                />
                <datalist id="origin-country-options">
                  {originCountries.map((country) => (
                    <option key={country} value={country} />
                  ))}
                </datalist>
              </div>
            </label>
            <label className="block mt-4">
              <span className="text-xs font-black">Destination</span>
              <select
                className="input mt-2"
                value={destinationName}
                onChange={(event) => setDestinationName(event.target.value)}
              >
                <option>Suggest somewhere</option>
                {destinations.map((destination) => (
                  <option key={destination.slug} value={destination.name}>
                    {destination.name}, {destination.country}
                  </option>
                ))}
                <optgroup label="India places">
                  {indiaPlaces.map((place) => (
                    <option key={place.id} value={`india:${place.id}`}>
                      {place.name} — {place.city}
                    </option>
                  ))}
                </optgroup>
              </select>
              <Link href="/india-places" className="mt-2 inline-block text-xs font-black text-[#176b4d]">
                Search the complete India catalogue →
              </Link>
            </label>
          </section>
        )}

        {step === 1 && (
          <section className="mt-8 float-in">
            <Wallet size={32} className="text-[#176b4d]" />
            <h1 className="text-3xl font-black mt-3">Set the trip budget.</h1>
            <p className="muted text-sm mt-2">Total for everyone, excluding international flights if you prefer.</p>
            <div className="card p-5 mt-6 text-center">
              <div className="text-xs muted">Total budget</div>
              <div className="text-4xl font-black mt-2">₹{budget.toLocaleString('en-IN')}</div>
              <label className="mt-5 block text-left">
                <span className="sr-only">Trip budget in rupees</span>
                <span className="flex overflow-hidden rounded-2xl border border-[#e2e8e4] bg-[#f7f9f8] focus-within:border-[#91b4a3] focus-within:ring-3 focus-within:ring-[#176b4d]/8">
                  <span className="grid w-14 shrink-0 place-items-center border-r border-[#e2e8e4] bg-[#edf7f1] text-lg font-black text-[#176b4d]" aria-hidden="true">₹</span>
                <input
                  aria-label="Trip budget in rupees"
                  type="number"
                  inputMode="numeric"
                  min="1000"
                  step="1000"
                  value={budget || ''}
                  onChange={(event) => setBudget(Math.max(0, Number(event.target.value)))}
                  className="min-w-0 flex-1 bg-transparent px-4 py-3 text-lg font-black outline-none"
                  placeholder="Type your total budget"
                />
                </span>
              </label>
              <p className="mt-2 text-left text-[11px] muted">Type any amount from ₹1,000.</p>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="mt-8 float-in">
            <h1 className="text-3xl font-black">When are you going?</h1>
            <label className="block mt-6">
              <span className="text-xs font-black">Start date</span>
              <input
                type="date"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                className="input mt-2"
              />
            </label>
            <div className="mt-5 text-xs font-black">Duration</div>
            <div className="grid grid-cols-4 gap-2 mt-2">
              {[2, 3, 4, 5, 7, 10, 12, 14].map((numberOfDays) => (
                <button
                  type="button"
                  key={numberOfDays}
                  onClick={() => setDuration(numberOfDays)}
                  className={`py-3 rounded-2xl font-black ${
                    duration === numberOfDays
                      ? 'bg-[#163d30] text-white'
                      : 'bg-white border border-[#e3e9e5]'
                  }`}
                >
                  {numberOfDays}d
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="mt-8 float-in">
            <Users size={32} className="text-[#176b4d]" />
            <h1 className="text-3xl font-black mt-3">Who’s travelling?</h1>
            <div className="card p-5 mt-6 flex items-center justify-between">
              <div>
                <div className="font-black">Travellers</div>
                <div className="text-xs muted">Including you</div>
              </div>
              <div className="flex gap-4 items-center">
                <button
                  type="button"
                  aria-label="Remove traveller"
                  onClick={() => setTravellers(Math.max(1, travellers - 1))}
                  className="w-10 h-10 rounded-full bg-[#eff5f1] font-black"
                >
                  −
                </button>
                <span className="text-xl font-black">{travellers}</span>
                <button
                  type="button"
                  aria-label="Add traveller"
                  onClick={() => setTravellers(travellers + 1)}
                  className="w-10 h-10 rounded-full bg-[#163d30] text-white font-black"
                >
                  +
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {travellerTypes.map((type) => (
                <button
                  type="button"
                  onClick={() => setTravellerType(type)}
                  key={type}
                  className={`p-4 rounded-2xl font-bold ${
                    travellerType === type
                      ? 'bg-[#163d30] text-white'
                      : 'bg-white border border-[#e3e9e5]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="mt-8 float-in">
            <h1 className="text-3xl font-black">What makes a trip good?</h1>
            <p className="muted text-sm mt-2">Pick as many as you want.</p>
            <div className="flex flex-wrap gap-2 mt-6">
              {interests.map((interest) => {
                const selected = selectedInterests.includes(interest);
                return (
                  <button
                    type="button"
                    key={interest}
                    onClick={() =>
                      setSelectedInterests(
                        selected
                          ? selectedInterests.filter((item) => item !== interest)
                          : [...selectedInterests, interest],
                      )
                    }
                    className={`chip ${selected ? 'active' : ''}`}
                  >
                    {selected && <Check size={13} className="inline mr-1" />}
                    {interest}
                  </button>
                );
              })}
            </div>
            {accessibilityMode && accessNeeds.length > 0 && (
              <div className="mt-6 rounded-2xl border border-[#cfe8dc] bg-[#edf8f2] p-4">
                <div className="flex gap-2 items-center text-[#176b4d]">
                  <Accessibility size={18} />
                  <span className="text-sm font-black">Accessibility Mode is included</span>
                </div>
                <p className="mt-2 text-xs text-[#50675d]">
                  {accessNeeds
                    .map((need) => accessNeedOptions.find((option) => option.id === need)?.shortLabel)
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            )}
          </section>
        )}

        {step === 5 && !result && (
          <section className="mt-8 float-in">
            <h1 className="text-3xl font-black">Fine-tune the vibe.</h1>
            <div className="mt-6">
              <div className="text-xs font-black">Travel pace</div>
              <div className="flex gap-2 mt-2 overflow-x-auto hide-scrollbar">
                {paces.map((option) => (
                  <button
                    type="button"
                    className={`chip ${pace === option ? 'active' : ''}`}
                    onClick={() => setPace(option)}
                    key={option}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5">
              <div className="text-xs font-black">Food preference</div>
              <div className="flex gap-2 mt-2 overflow-x-auto hide-scrollbar">
                {foods.map((option) => (
                  <button
                    type="button"
                    className={`chip ${food === option ? 'active' : ''}`}
                    onClick={() => setFood(option)}
                    key={option}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6 card p-5">
              <div className="flex justify-between">
                <div className="font-black text-sm">Adventure level</div>
                <div className="font-black text-[#176b4d]">{adventure}%</div>
              </div>
              <input
                aria-label="Adventure level"
                type="range"
                min="0"
                max="100"
                value={adventure}
                onChange={(event) => setAdventure(+event.target.value)}
                className="w-full mt-4 accent-[#176b4d]"
              />
            </div>
            <label className="block mt-5">
              <span className="text-xs font-black">Anything else?</span>
              <textarea
                className="input mt-2 min-h-24 resize-none"
                value={extra}
                onChange={(event) => setExtra(event.target.value)}
              />
            </label>
            <div className="mt-5 soft-card p-4">
              <div className="text-[10px] font-black tracking-wider uppercase text-[#176b4d]">
                Roamly match preview
              </div>
              <div className="font-black text-xl mt-1">{recommendation.name}</div>
              <div className="text-xs muted mt-1">
                Fits {selectedInterests.slice(0, 3).join(', ')} · {recommendation.smartWindow} is its smart window
              </div>
              {match !== null && (
                <div className="mt-2 text-xs font-black text-[#176b4d]">
                  Accessibility evidence match · {match}%
                </div>
              )}
            </div>
          </section>
        )}

        {result && (
          <section className="mt-8 text-center float-in">
            <div className="w-20 h-20 rounded-full bg-[#eaf5ef] grid place-items-center mx-auto">
              <Sparkles size={34} className="text-[#176b4d]" />
            </div>
            <h1 className="text-3xl font-black mt-5">Trip built.</h1>
            <p className="muted text-sm mt-2">
              Creating your {duration}-day {result.name} itinerary
              {originCountry !== result.country ? ' and international checklist' : ''}.
            </p>
            <div className="mt-6 card overflow-hidden text-left">
              <img src={result.image} alt="" className="w-full h-40 object-cover" />
              <div className="p-4">
                <div className="font-black text-xl">{result.name}</div>
                <div className="text-sm muted">
                  {travellerType} · {travellers} travellers · {pace}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {!result && (
        <div className="sticky bottom-[68px] p-4 bg-[#f7faf8]/95 backdrop-blur border-t border-[#e5ebe7]">
          <button
            type="button"
            onClick={() => (step < 5 ? setStep(step + 1) : generate())}
            disabled={!canContinue}
            className="primary w-full flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {step < 5 ? 'Continue' : 'Generate my itinerary'}
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
