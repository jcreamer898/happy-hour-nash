import { Form, Link } from "@remix-run/react";
import type { HappyHourDeal } from "~/utils/types";

type DealCardProps = {
  deal: HappyHourDeal;
  returnTo: string;
};

export const DealCard = ({ deal, returnTo }: DealCardProps) => {
  const favoriteIntent = deal.favoriteId ? "unfavorite" : "favorite";

  return (
    <article className="deal-card">
      <div className="deal-card__header">
        <div>
          <p className="eyebrow">
            {deal.city}
            {deal.neighborhood ? ` / ${deal.neighborhood}` : ""}
          </p>
          <h2>
            <Link to={`/venues/${deal.venueId}`}>{deal.venueName}</Link>
          </h2>
        </div>
        <Form method="post">
          <input type="hidden" name="intent" value={favoriteIntent} />
          <input type="hidden" name="venueId" value={deal.venueId} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <button className="favorite-button" type="submit">
            {deal.favoriteId ? "Saved" : "Save"}
          </button>
        </Form>
      </div>

      <div className="deal-card__time">
        <span>{deal.dayOfWeek}</span>
        <span>{deal.isAllDay ? "All day" : `${deal.startTime} - ${deal.endTime}`}</span>
      </div>

      <p className="deal-card__specials">{deal.specials}</p>

      <div className="deal-card__tags">
        {deal.meta.cuisine ? <span>{deal.meta.cuisine}</span> : null}
        {deal.meta.vibe ? <span>{deal.meta.vibe}</span> : null}
      </div>
    </article>
  );
};
