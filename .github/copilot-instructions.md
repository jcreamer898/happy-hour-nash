# Copilot instructions for this repository

This repository is a simple happy hour app for the Nashville and Franklin area. The stack is Remix, TypeScript, React, and SQLite.

Future Copilot sessions should inspect the current files before assuming deployment target or authentication/session strategy.

## Build, test, and lint commands

Install dependencies and initialize local SQLite data before running the app:

- `npm install`
- `npm run init-db`
- `npm run dev`

Project checks:

- Build: `npm run build`
- Lint: `npm run lint`
- Full test suite: `npm test`
- Single test file: `npm test -- app/utils/types.test.ts`

## Architecture

The product is a location-focused happy hour listing app with favoriting. The app makes it easy to browse happy hours in Nashville and Franklin, view practical venue/deal details, and save favorites.

The current architecture is:

- Remix routes provide the web UI and server-side data loading/actions.
- SQLite is initialized from SQL files in `schemas/` into `data/happy-hour.db`.
- `app/utils/db.server.ts` owns SQLite connection/bootstrap behavior.
- `app/utils/happy-hours.server.ts` owns query/mutation functions for venues, happy hours, and favorites.
- The domain model centers on venues, happy hour deals, Nashville/Franklin areas, and demo-user favorites.
- Resource routes expose REST-style APIs at `/api/venues`, `/api/happy-hours`, and `/api/favorites`.

Favorites currently use demo user id `1`; replace that with the real session/auth user when authentication is added.

## Repository conventions

- Keep data mutations for favorites in Remix actions rather than client-only state.
- Keep listing/detail data loading in Remix loaders so pages are useful on first render.
- Treat Nashville and Franklin as first-class supported areas, not generic free-text locations.
- Use a clean neon light themed design language: dark-friendly surfaces, bright accent colors, soft glow effects, readable contrast, and restrained use of decorative lighting effects.
- Prefer simple, readable module-level functions for app logic over class-based abstractions.
- Keep server-only database code in `*.server.ts` modules.
- Seed and schema changes should flow through `schemas/`; `npm run init-db` rebuilds local data from those files.

## MCP servers

The local Copilot CLI environment is configured with the Playwright MCP server for browser automation and end-to-end checks once the Remix app exists.
