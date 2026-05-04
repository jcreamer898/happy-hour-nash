import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
import { getDb } from "~/utils/db.server";
import { listHappyHourDeals } from "~/utils/happy-hours.server";
import { daysOfWeek } from "~/utils/types";

export const loader = ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);

  return json({
    happyHours: listHappyHourDeals({
      city: url.searchParams.get("city") || undefined,
      day: url.searchParams.get("day") || undefined,
      q: url.searchParams.get("q") || undefined,
      favoritesOnly: url.searchParams.get("favorites") === "true",
    }),
  });
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== "POST") {
    throw new Response("Method not allowed", { status: 405 });
  }

  const happyHour = await request.json();

  if (
    !Number.isInteger(happyHour.venueId) ||
    !daysOfWeek.includes(happyHour.dayOfWeek) ||
    !happyHour.startTime ||
    !happyHour.endTime
  ) {
    throw new Response("venueId, dayOfWeek, startTime, and endTime are required", {
      status: 400,
    });
  }

  const result = getDb()
    .prepare(
      `
      INSERT INTO happy_hours (venue_id, day_of_week, start_time, end_time, specials, is_all_day)
      VALUES (@venueId, @dayOfWeek, @startTime, @endTime, @specials, @isAllDay)
    `,
    )
    .run({
      venueId: happyHour.venueId,
      dayOfWeek: happyHour.dayOfWeek,
      startTime: happyHour.startTime,
      endTime: happyHour.endTime,
      specials: happyHour.specials ?? null,
      isAllDay: happyHour.isAllDay ? 1 : 0,
    });

  return json({ id: result.lastInsertRowid }, { status: 201 });
};
