import { json, type ActionFunctionArgs } from "@remix-run/node";
import { getDb } from "~/utils/db.server";
import { listVenues } from "~/utils/happy-hours.server";

export const loader = () => json({ venues: listVenues() });

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== "POST") {
    throw new Response("Method not allowed", { status: 405 });
  }

  const venue = await request.json();

  if (!venue.name || !venue.city) {
    throw new Response("Venue name and city are required", { status: 400 });
  }

  const result = getDb()
    .prepare(
      `
      INSERT INTO venues (name, neighborhood, city, state, address, website, phone, meta)
      VALUES (@name, @neighborhood, @city, @state, @address, @website, @phone, @meta)
    `,
    )
    .run({
      name: venue.name,
      neighborhood: venue.neighborhood ?? null,
      city: venue.city,
      state: venue.state ?? "TN",
      address: venue.address ?? null,
      website: venue.website ?? null,
      phone: venue.phone ?? null,
      meta: JSON.stringify(venue.meta ?? {}),
    });

  return json({ id: result.lastInsertRowid }, { status: 201 });
};
