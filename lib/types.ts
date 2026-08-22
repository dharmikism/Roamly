export type Season = {
  name: string;
  months: string;
  crowd: 'Low' | 'Medium' | 'High';
  price: '₹' | '₹₹' | '₹₹₹';
  weather: string;
};

export type Destination = {
  slug: string;
  name: string;
  country: string;
  continent: string;
  image: string;
  description: string;
  rating: number;
  dailyBudget: number;
  bestTime: string;
  category: string;
  crowd: string;
  weather: string;
  smartWindow: string;
  smartReason: string;
  seasons: Season[];
  activities: string[];
  attractions: string[];
  foods: string[];
  tripCost: string;
  tags: string[];
};

export type AccessNeed = 'mobility' | 'vision' | 'hearing' | 'communication';

export type ChecklistCategory =
  | 'Entry documents'
  | 'Money & payments'
  | 'Insurance'
  | 'Connectivity'
  | 'Arrival & transport'
  | 'Health & safety'
  | 'Accessibility'
  | 'My items';

export type ChecklistItem = {
  id: string;
  label: string;
  category: ChecklistCategory;
  completed: boolean;
};

export type Activity = {
  id: string;
  title: string;
  time: string;
  location: string;
  cost: number;
  notes?: string;
  lat: number;
  lng: number;
  category: string;
};

export type TripDay = { day: number; date: string; activities: Activity[] };

export type Trip = {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  travellers: number;
  budget: number;
  actualSpend: number;
  image: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  interests: string[];
  days: TripDay[];
  origin?: string;
  originCountry?: string;
  destinationCountry?: string;
  isInternational?: boolean;
  checklist?: ChecklistItem[];
  accessibilityNeeds?: AccessNeed[];
};
