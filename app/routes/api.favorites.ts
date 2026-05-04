import { json, type ActionFunctionArgs } from "@remix-run/node";
import {
  favoriteVenue,
  listFavorites,
  unfavoriteVenue,
} from "~/utils/happy-hours.server";

export const loader = () => json({ favorites: listFavorites() });

export const action = async ({ request }: ActionFunctionArgs) => {
  const favorite = await request.json();

  if (!Number.isInteger(favorite.venueId)) {
    throw new Response("venueId is required", { status: 400 });
  }

  if (request.method === "POST") {
    favoriteVenue(favorite.venueId, favorite.notes);
    return json({ ok: true }, { status: 201 });
  }

  if (request.method === "DELETE") {
    unfavoriteVenue(favorite.venueId);
    return json({ ok: true });
  }

  throw new Response("Method not allowed", { status: 405 });
};
