-- =============================================
-- Happy Hour Finder - Venues Table
-- =============================================

CREATE TABLE IF NOT EXISTS venues (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  neighborhood TEXT,
  city TEXT NOT NULL DEFAULT 'Nashville',
  state TEXT NOT NULL DEFAULT 'TN',
  address TEXT,
  latitude REAL,
  longitude REAL,
  website TEXT,
  phone TEXT,
  meta JSON,  -- flexible blob: cuisine, vibe, parking, patio, etc.
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Full-text search index for fast searching
CREATE VIRTUAL TABLE IF NOT EXISTS venues_fts USING fts5(
  name,
  neighborhood,
  city,
  content='venues',
  content_rowid='id'
);

-- Triggers to keep FTS index in sync
CREATE TRIGGER IF NOT EXISTS venues_ai AFTER INSERT ON venues BEGIN
  INSERT INTO venues_fts(rowid, name, neighborhood, city)
  VALUES (new.id, new.name, new.neighborhood, new.city);
END;

CREATE TRIGGER IF NOT EXISTS venues_ad AFTER DELETE ON venues BEGIN
  INSERT INTO venues_fts(venues_fts, rowid, name, neighborhood, city)
  VALUES ('delete', old.id, old.name, old.neighborhood, old.city);
END;

CREATE TRIGGER IF NOT EXISTS venues_au AFTER UPDATE ON venues BEGIN
  INSERT INTO venues_fts(venues_fts, rowid, name, neighborhood, city)
  VALUES ('delete', old.id, old.name, old.neighborhood, old.city);
  INSERT INTO venues_fts(rowid, name, neighborhood, city)
  VALUES (new.id, new.name, new.neighborhood, new.city);
END;

-- Updated_at trigger
CREATE TRIGGER IF NOT EXISTS venues_updated AFTER UPDATE ON venues BEGIN
  UPDATE venues SET updated_at = CURRENT_TIMESTAMP WHERE id = new.id;
END;
