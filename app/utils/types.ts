export const daysOfWeek = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type DayOfWeek = (typeof daysOfWeek)[number];

export type VenueMeta = {
  cuisine?: string;
  vibe?: string;
  parking?: string;
  patio?: string;
};

export type Venue = {
  id: number;
  name: string;
  neighborhood: string | null;
  city: string;
  state: string;
  address: string | null;
  website: string | null;
  phone: string | null;
  meta: VenueMeta;
};

export type HappyHourDeal = {
  id: number;
  venueId: number;
  venueName: string;
  neighborhood: string | null;
  city: string;
  address: string | null;
  website: string | null;
  meta: VenueMeta;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  specials: string | null;
  isAllDay: boolean;
  favoriteId: number | null;
};

export type Favorite = {
  id: number;
  venueId: number;
  userId: number;
  notes: string | null;
  createdAt: string;
};
