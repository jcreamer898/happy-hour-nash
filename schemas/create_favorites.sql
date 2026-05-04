-- =============================================
-- Happy Hour Finder - Favorites & Users Tables
-- =============================================

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  venue_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  notes TEXT,  -- personal notes: 'best patio in Franklin'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(venue_id, user_id)  -- prevent duplicate favorites
);

-- Index for quick "show my favorites" lookup
CREATE INDEX IF NOT EXISTS idx_favorites_user
  ON favorites(user_id);
