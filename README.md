# Happy Hour Nash

A Remix + SQLite happy hour finder for Nashville and Franklin. The app lists local happy hour deals, supports filtering by city/day/search, and lets a demo user favorite venues.

## Commands

```sh
npm install
npm run init-db
npm run dev
```

Other useful commands:

```sh
npm run build
npm run lint
npm test
npm test -- app/path/to/file.test.ts
```

## Data

The SQLite schema and seed data live in `schemas/`. Running `npm run init-db` rebuilds `data/happy-hour.db` from those SQL files and creates a demo user for favorites.

## API routes

- `GET /api/venues`
- `POST /api/venues`
- `GET /api/happy-hours`
- `POST /api/happy-hours`
- `GET /api/favorites`
- `POST /api/favorites`
- `DELETE /api/favorites`
