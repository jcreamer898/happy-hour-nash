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

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

if (fs.existsSync(databasePath)) {
  fs.rmSync(databasePath);
}

const db = new Database(databasePath);
db.pragma("foreign_keys = ON");

for (const file of schemaFiles) {
  db.exec(fs.readFileSync(path.join(root, file), "utf8"));
}

db.prepare(
  "INSERT OR IGNORE INTO users (id, name, email) VALUES (1, 'Demo Guest', 'demo@happyhournash.local')",
).run();

db.close();

console.log(`SQLite database initialized at ${databasePath}`);
