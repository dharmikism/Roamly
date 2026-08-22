import { Destination, AccessNeed } from './types';
import { indiaPlaces, type IndiaPlace } from './indiaPlaces.generated';

export { indiaPlaces, type IndiaPlace } from './indiaPlaces.generated';

export const indiaPlaceCities = [...new Set(indiaPlaces.map((place) => place.city))].sort();

const cityImages: Record<string, string> = {
  Bengaluru: 'https://images.unsplash.com/photo-1675589412450-571c4a5afe6e?auto=format&fit=crop&w=1200&q=85',
  Chandigarh: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=85',
  Chennai: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=85',
  Coimbatore: 'https://images.unsplash.com/photo-1600100397608-f010fabb9b3d?auto=format&fit=crop&w=1200&q=85',
  Delhi: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=85',
  Guwahati: 'https://images.unsplash.com/photo-1627894483216-2138af692e32?auto=format&fit=crop&w=1200&q=85',
  Hyderabad: 'https://images.unsplash.com/photo-1750834115164-8c2658f18dd0?auto=format&fit=crop&w=1200&q=85',
  Kolkata: 'https://images.unsplash.com/photo-1598434191795-3c886e10f948?auto=format&fit=crop&w=1200&q=85',
  Manali: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=85',
  Mumbai: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=85',
  Munnar: 'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?auto=format&fit=crop&w=1200&q=85',
  Palakkad: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=85',
  Pune: 'https://images.unsplash.com/photo-1572782252655-9c8771392601?auto=format&fit=crop&w=1200&q=85',
};

export function indiaPlaceImage(place: IndiaPlace) {
  return cityImages[place.city] ?? cityImages.Hyderabad;
}

export function indiaPlaceMatch(place: IndiaPlace, needs: AccessNeed[]) {
  if (!needs.length) return 0;
  return Math.round(
    needs.reduce((sum, need) => sum + place.accessibility[need], 0) / needs.length,
  );
}

export function indiaPlaceToDestination(place: IndiaPlace): Destination {
  const activities = place.characteristics.length
    ? place.characteristics.map((item) => `${item[0]?.toUpperCase()}${item.slice(1)} experience`)
    : ['Local sightseeing', 'Neighbourhood walk', 'Regional food stop'];
  return {
    slug: `india-place-${place.id}`,
    name: place.name,
    country: 'India',
    continent: 'Asia',
    image: indiaPlaceImage(place),
    description: `${place.name} is one of ${place.city}'s locations imported from the Roamly India dataset.`,
    rating: 4.3,
    dailyBudget: 2800,
    bestTime: 'Oct–Mar',
    category: place.characteristics[0] ? `${place.characteristics[0]} & Local` : 'Local attraction',
    crowd: 'Medium',
    weather: 'Seasonal · Check locally',
    smartWindow: 'Oct – Mar',
    smartReason: 'Demo planning window; verify weather, opening hours and access before travelling.',
    seasons: [
      { name: 'Peak', months: 'Nov–Jan', crowd: 'High', price: '₹₹', weather: 'Generally mild' },
      { name: 'Shoulder', months: 'Feb–Mar · Oct', crowd: 'Medium', price: '₹₹', weather: 'Variable' },
      { name: 'Off-season', months: 'Apr–Sep', crowd: 'Low', price: '₹', weather: 'Hot / monsoon' },
    ],
    activities,
    attractions: [place.name, ...activities.slice(0, 3)],
    foods: ['Regional thali', 'Local street food', 'Seasonal speciality'],
    tripCost: '₹12k–₹30k / person',
    tags: ['India', place.city, ...place.characteristics],
  };
}
