import { getDb } from "~/utils/db.server";
import { daysOfWeek, type DayOfWeek, type HappyHourDeal, type Venue, type VenueMeta } from "~/utils/types";

const demoUserId = 1;

type DealRow = {
  id: number;
  venue_id: number;
  venue_name: string;
  neighborhood: string | null;
  city: string;
  address: string | null;
  website: string | null;
  meta: string | null;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  specials: string | null;
  is_all_day: number;
  favorite_id: number | null;
};

type VenueRow = {
  id: number;
  name: string;
  neighborhood: string | null;
  city: string;
  state: string;
  address: string | null;
  website: string | null;
  phone: string | null;
  meta: string | null;
};

export type DealFilters = {
  city?: string;
  day?: string;
  q?: string;
  favoritesOnly?: boolean;
};

const parseMeta = (meta: string | null): VenueMeta => {
  if (!meta) {
    return {};
  }

  return JSON.parse(meta) as VenueMeta;
};

const toDeal = (row: DealRow): HappyHourDeal => ({
  id: row.id,
  venueId: row.venue_id,
  venueName: row.venue_name,
  neighborhood: row.neighborhood,
  city: row.city,
  address: row.address,
  website: row.website,
  meta: parseMeta(row.meta),
  dayOfWeek: row.day_of_week,
  startTime: row.start_time,
  endTime: row.end_time,
  specials: row.specials,
  isAllDay: row.is_all_day === 1,
  favoriteId: row.favorite_id,
});

const toVenue = (row: VenueRow): Venue => ({
  id: row.id,
  name: row.name,
  neighborhood: row.neighborhood,
  city: row.city,
  state: row.state,
  address: row.address,
  website: row.website,
  phone: row.phone,
  meta: parseMeta(row.meta),
});

const dayOrderSql = `
  CASE hh.day_of_week
    WHEN 'Monday' THEN 1
    WHEN 'Tuesday' THEN 2
    WHEN 'Wednesday' THEN 3
    WHEN 'Thursday' THEN 4
    WHEN 'Friday' THEN 5
    WHEN 'Saturday' THEN 6
    WHEN 'Sunday' THEN 7
  END
`;

const buildDealWhere = (filters: DealFilters) => {
  const clauses: string[] = [];
  const params: Record<string, string | number> = { userId: demoUserId };

  if (filters.city) {
    clauses.push("v.city = @city");
    params.city = filters.city;
  }

  if (filters.day && daysOfWeek.includes(filters.day as DayOfWeek)) {
    clauses.push("hh.day_of_week = @day");
    params.day = filters.day;
  }

  if (filters.q) {
    clauses.push(`(
      v.name LIKE @query OR
      v.neighborhood LIKE @query OR
      v.city LIKE @query OR
      hh.specials LIKE @query
    )`);
    params.query = `%${filters.q}%`;
  }

  if (filters.favoritesOnly) {
    clauses.push("f.id IS NOT NULL");
  }

  return {
    whereSql: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
};

export const listHappyHourDeals = (filters: DealFilters = {}) => {
  const db = getDb();
  const { whereSql, params } = buildDealWhere(filters);
  const rows = db
    .prepare(
      `
      SELECT
        hh.id,
        hh.venue_id,
        v.name as venue_name,
        v.neighborhood,
        v.city,
        v.address,
        v.website,
        v.meta,
        hh.day_of_week,
        hh.start_time,
        hh.end_time,
        hh.specials,
        hh.is_all_day,
        f.id as favorite_id
      FROM happy_hours hh
      JOIN venues v ON v.id = hh.venue_id
      LEFT JOIN favorites f ON f.venue_id = v.id AND f.user_id = @userId
      ${whereSql}
      ORDER BY v.city, v.neighborhood, v.name, ${dayOrderSql}, hh.start_time
      LIMIT 180
    `,
    )
    .all(params) as DealRow[];

  return rows.map(toDeal);
};

export const listCities = () => {
  const db = getDb();
  const rows = db
    .prepare("SELECT DISTINCT city FROM venues ORDER BY city")
    .all() as { city: string }[];

  return rows.map((row) => row.city);
};

export const listVenues = () => {
  const db = getDb();
  const rows = db
    .prepare("SELECT id, name, neighborhood, city, state, address, website, phone, meta FROM venues ORDER BY city, neighborhood, name")
    .all() as VenueRow[];

  return rows.map(toVenue);
};

export const getVenue = (venueId: number) => {
  const db = getDb();
  const row = db
    .prepare("SELECT id, name, neighborhood, city, state, address, website, phone, meta FROM venues WHERE id = ?")
    .get(venueId) as VenueRow | undefined;

  return row ? toVenue(row) : null;
};

export const getVenueDeals = (venueId: number) => {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT
        hh.id,
        hh.venue_id,
        v.name as venue_name,
        v.neighborhood,
        v.city,
        v.address,
        v.website,
        v.meta,
        hh.day_of_week,
        hh.start_time,
        hh.end_time,
        hh.specials,
        hh.is_all_day,
        f.id as favorite_id
      FROM happy_hours hh
      JOIN venues v ON v.id = hh.venue_id
      LEFT JOIN favorites f ON f.venue_id = v.id AND f.user_id = ?
      WHERE v.id = ?
      ORDER BY ${dayOrderSql}, hh.start_time
    `,
    )
    .all(demoUserId, venueId) as DealRow[];

  return rows.map(toDeal);
};

export const favoriteVenue = (venueId: number, notes?: string) => {
  const db = getDb();
  db.prepare(
    "INSERT OR IGNORE INTO favorites (venue_id, user_id, notes) VALUES (?, ?, ?)",
  ).run(venueId, demoUserId, notes ?? null);
};

export const unfavoriteVenue = (venueId: number) => {
  const db = getDb();
  db.prepare("DELETE FROM favorites WHERE venue_id = ? AND user_id = ?").run(
    venueId,
    demoUserId,
  );
};

export const listFavorites = () => {
  const db = getDb();
  return db
    .prepare(
      `
      SELECT id, venue_id as venueId, user_id as userId, notes, created_at as createdAt
      FROM favorites
      WHERE user_id = ?
      ORDER BY created_at DESC
    `,
    )
    .all(demoUserId);
};
