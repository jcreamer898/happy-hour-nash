import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
import { Form, Link, redirect, useLoaderData } from "@remix-run/react";
import {
  favoriteVenue,
  getVenue,
  getVenueDeals,
  unfavoriteVenue,
} from "~/utils/happy-hours.server";

export const loader = ({ params }: LoaderFunctionArgs) => {
  const venueId = Number(params.venueId);

  if (!Number.isInteger(venueId)) {
    throw new Response("Invalid venue id", { status: 400 });
  }

  const venue = getVenue(venueId);

  if (!venue) {
    throw new Response("Venue not found", { status: 404 });
  }

  return json({
    venue,
    deals: getVenueDeals(venueId),
  });
};

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const venueId = Number(params.venueId);
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (!Number.isInteger(venueId)) {
    throw new Response("Invalid venue id", { status: 400 });
  }

  if (intent === "favorite") {
    favoriteVenue(venueId);
  } else if (intent === "unfavorite") {
    unfavoriteVenue(venueId);
  } else {
    throw new Response("Invalid favorite action", { status: 400 });
  }

  return redirect(`/venues/${venueId}`);
};

export default function VenueDetail() {
  const { venue, deals } = useLoaderData<typeof loader>();
  const isFavorite = deals.some((deal) => deal.favoriteId);

  return (
    <main className="page-shell page-shell--narrow">
      <Link className="back-link" to="/">
        Back to deals
      </Link>

      <section className="venue-hero">
        <p className="eyebrow">
          {venue.city}
          {venue.neighborhood ? ` / ${venue.neighborhood}` : ""}
        </p>
        <h1>{venue.name}</h1>
        <p>{venue.meta.cuisine ?? "Happy hour spot"}</p>
        <Form method="post">
          <input
            type="hidden"
            name="intent"
            value={isFavorite ? "unfavorite" : "favorite"}
          />
          <button className="favorite-button favorite-button--large" type="submit">
            {isFavorite ? "Saved to favorites" : "Save venue"}
          </button>
        </Form>
      </section>

      <section className="panel">
        <h2>Venue details</h2>
        <dl className="detail-list">
          <div>
            <dt>Vibe</dt>
            <dd>{venue.meta.vibe ?? "Not specified"}</dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>{venue.address || "Not listed yet"}</dd>
          </div>
          <div>
            <dt>Website</dt>
            <dd>
              {venue.website ? (
                <a href={venue.website}>{venue.website}</a>
              ) : (
                "Not listed yet"
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel">
        <h2>Happy hours</h2>
        <div className="schedule-list">
          {deals.map((deal) => (
            <article key={deal.id} className="schedule-item">
              <div>
                <strong>{deal.dayOfWeek}</strong>
                <span>
                  {deal.isAllDay ? "All day" : `${deal.startTime} - ${deal.endTime}`}
                </span>
              </div>
              <p>{deal.specials}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
