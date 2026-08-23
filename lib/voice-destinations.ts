import { destinations } from './data';
import { indiaPlaces } from './indiaPlaces';

export type VoiceDestination = {
  displayName: string;
  plannerValue: string;
  source: 'featured' | 'india-place';
};

const aliases: Record<string, string> = {
  bangalore: 'Bengaluru',
  bangalor: 'Bengaluru',
  bangaluru: 'Bengaluru',
  bengalore: 'Bengaluru',
  beguluru: 'Bengaluru',
  bengaluru: 'Bengaluru',
  bombay: 'Mumbai',
  'new delhi': 'Delhi',
  calcutta: 'Kolkata',
  madras: 'Chennai & Tamil Nadu',
  chennai: 'Chennai & Tamil Nadu',
  'tamil nadu': 'Chennai & Tamil Nadu',
  hyderabad: 'Hyderabad & Telangana',
  telangana: 'Hyderabad & Telangana',
  'new york': 'New York City',
  nyc: 'New York City',
  switzerland: 'Interlaken',
  'cape town': 'Cape Town',
};

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function editDistance(left: string, right: string) {
  const row = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    let diagonal = row[0];
    row[0] = leftIndex;
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const previous = row[rightIndex];
      row[rightIndex] = Math.min(
        row[rightIndex] + 1,
        row[rightIndex - 1] + 1,
        diagonal + (left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1),
      );
      diagonal = previous;
    }
  }
  return row[right.length];
}

const featuredEntries = destinations.map((destination) => ({
  keys: [destination.name, destination.slug],
  value: {
    displayName: destination.name,
    plannerValue: destination.name,
    source: 'featured' as const,
  },
}));

const indiaEntries = indiaPlaces.map((place) => ({
  keys: [place.name, `${place.name} ${place.city}`, place.id],
  value: {
    displayName: `${place.name}, ${place.city}`,
    plannerValue: `india:${place.id}`,
    source: 'india-place' as const,
  },
}));

const entries = [...featuredEntries, ...indiaEntries];

export function extractTripDestination(transcript: string) {
  const cleaned = transcript
    .replace(/^\s*(?:hey|okay|ok)\s+google[,.]?\s*/i, '')
    .replace(/^\s*(?:ask|tell)\s+roamly\s+to\s+/i, '')
    .trim();
  const patterns = [
    /\b(?:plan|create|make|book)(?:\s+(?:me|us))?(?:\s+(?:a|my|our))?\s+trip(?:\s+for\s+(?:me|us))?\s+(?:to|in|for)\s+(.+)$/i,
    /\b(?:take\s+(?:me|us)|travel|go)\s+to\s+(.+)$/i,
    /\b(?:visit)\s+(.+)$/i,
  ];
  const match = patterns.map((pattern) => cleaned.match(pattern)).find(Boolean);
  if (!match?.[1]) return null;
  return match[1]
    .replace(/\s+(?:please|for\s+\d+\s+days?|next\s+(?:week|month)|this\s+weekend)\s*$/i, '')
    .replace(/[?.!,]+$/g, '')
    .trim();
}

export function resolveVoiceDestination(rawValue: string): VoiceDestination | null {
  const query = normalize(rawValue);
  if (!query) return null;

  const alias = aliases[query];
  if (alias) {
    const destination = destinations.find((item) => item.name === alias);
    if (destination) {
      return { displayName: destination.name, plannerValue: destination.name, source: 'featured' };
    }
  }

  for (const entry of entries) {
    if (entry.keys.some((key) => normalize(key) === query)) return entry.value;
  }

  // Speech recognition often misses one letter in a city name. Accept only a strong, unique match.
  if (query.length < 5) return null;
  const ranked = entries
    .flatMap((entry) => entry.keys.map((key) => ({ entry, distance: editDistance(query, normalize(key)) })))
    .sort((left, right) => left.distance - right.distance);
  const best = ranked[0];
  const second = ranked.find((candidate) => candidate.entry.value.plannerValue !== best?.entry.value.plannerValue);
  const allowedDistance = Math.max(1, Math.floor(query.length * 0.18));
  if (!best || best.distance > allowedDistance || (second && second.distance === best.distance)) return null;
  return best.entry.value;
}

export function parseVoiceConfirmation(transcript: string): 'yes' | 'no' | null {
  const answer = normalize(transcript);
  if (/^(?:no|nope|nah|cancel|stop|do not|dont)(?:\s|$)/.test(answer)) return 'no';
  if (/^(?:yes|yeah|yep|sure|okay|ok|confirm|proceed|do it|go ahead)(?:\s|$)/.test(answer)) return 'yes';
  return null;
}

export function destinationFromAppUrl(value: string) {
  try {
    const url = new URL(value);
    const isPlanner = url.host.toLowerCase() === 'planner' || url.pathname.replace(/\/$/, '').endsWith('/planner');
    if (!isPlanner) return null;
    return url.searchParams.get('destination')?.trim() || null;
  } catch {
    return null;
  }
}
