import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const databasePath = process.env.DATABASE_PATH ?? path.join(root, "data", "happy-hour.db");
const schemaFiles = [
  "schemas/create_venues.sql",
  "schemas/create_happy_hours.sql",
  "schemas/create_favorites.sql",
  "schemas/seed_data.sql",
];

let database: Database.Database | undefined;

const initializeDatabase = () => {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });

  const db = new Database(databasePath);
  db.pragma("foreign_keys = ON");

  const venueCount = db
    .prepare(
      "SELECT count(*) as count FROM sqlite_master WHERE type = 'table' AND name = 'venues'",
    )
    .get() as { count: number };

  if (venueCount.count === 0) {
    for (const file of schemaFiles) {
      db.exec(fs.readFileSync(path.join(root, file), "utf8"));
    }
  }

  db.prepare(
    "INSERT OR IGNORE INTO users (id, name, email) VALUES (1, 'Demo Guest', 'demo@happyhournash.local')",
  ).run();

  db.close();
};

export const getDb = () => {
  if (!database) {
    initializeDatabase();
    database = new Database(databasePath);
    database.pragma("foreign_keys = ON");
  }

  return database;
};
