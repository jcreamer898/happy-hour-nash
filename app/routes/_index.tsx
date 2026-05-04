import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
import { Form, Link, redirect, useLoaderData } from "@remix-run/react";
import { DealCard } from "~/components/DealCard";
import {
  favoriteVenue,
  listCities,
  listHappyHourDeals,
  unfavoriteVenue,
} from "~/utils/happy-hours.server";
import { getDayOfWeek } from "~/utils/dates";
import { daysOfWeek } from "~/utils/types";

export const loader = ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const city = url.searchParams.get("city") || undefined;
  const dayParam = url.searchParams.get("day");
  const selectedDay = dayParam ?? getDayOfWeek();
  const day = selectedDay === "all" ? undefined : selectedDay;
  const q = url.searchParams.get("q") || undefined;
  const favoritesOnly = url.searchParams.get("favorites") === "true";

  const deals = listHappyHourDeals({ city, day, q, favoritesOnly });

  return json({
    cities: listCities(),
    deals,
    filters: {
      city: city ?? "",
      day: selectedDay,
      q: q ?? "",
      favoritesOnly,
    },
    returnTo: `${url.pathname}${url.search}`,
    savedCount: deals.filter((deal) => deal.favoriteId).length,
  });
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const venueId = Number(formData.get("venueId"));
  const returnTo = String(formData.get("returnTo") || "/");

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

  return redirect(returnTo);
};

export default function Index() {
  const { cities, deals, filters, returnTo, savedCount } =
    useLoaderData<typeof loader>();

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Nashville + Franklin</p>
        <h1>Find the next neon-lit happy hour.</h1>
        <p className="hero__copy">
          Browse local specials, filter by city or day, and save favorite spots
          for your next after-work plan.
        </p>
        <div className="hero__stats">
          <span>{deals.length} visible deals</span>
          <span>{savedCount} saved in this view</span>
        </div>
      </section>

      <section className="panel">
        <Form className="filters" method="get">
          <label>
            Search
            <input
              name="q"
              placeholder="Sushi, Gulch, margaritas..."
              defaultValue={filters.q}
            />
          </label>

          <label>
            City
            <select name="city" defaultValue={filters.city}>
              <option value="">All cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>

          <label>
            Day
            <select name="day" defaultValue={filters.day}>
              <option value="all">All days</option>
              {daysOfWeek.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </label>

          <label className="checkbox-field">
            <input
              type="checkbox"
              name="favorites"
              value="true"
              defaultChecked={filters.favoritesOnly}
            />
            Favorites only
          </label>

          <button type="submit">Filter</button>
          <Link className="reset-link" to="/">
            Reset
          </Link>
        </Form>
      </section>

      <section className="deal-grid" aria-label="Happy hour deals">
        {deals.map((deal) => (
          <DealCard key={deal.id} deal={deal} returnTo={returnTo} />
        ))}
      </section>
    </main>
  );
}
