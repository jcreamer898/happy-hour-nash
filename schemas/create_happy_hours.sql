-- =============================================
-- Happy Hour Finder - Happy Hours Table
-- =============================================

CREATE TABLE IF NOT EXISTS happy_hours (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  venue_id INTEGER NOT NULL,
  day_of_week TEXT NOT NULL CHECK (day_of_week IN (
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
  )),
  start_time TEXT NOT NULL,  -- 24h format: '15:00'
  end_time TEXT NOT NULL,    -- 24h format: '18:00'
  specials TEXT,             -- '$5 margs, half-price apps'
  is_all_day INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE
);

-- Index for the most common query: "What's happening today?"
CREATE INDEX IF NOT EXISTS idx_happy_hours_day
  ON happy_hours(day_of_week);

-- Index for time-range lookups: "What's on right now?"
CREATE INDEX IF NOT EXISTS idx_happy_hours_time
  ON happy_hours(day_of_week, start_time, end_time);

-- Updated_at trigger
CREATE TRIGGER IF NOT EXISTS happy_hours_updated AFTER UPDATE ON happy_hours BEGIN
  UPDATE happy_hours SET updated_at = CURRENT_TIMESTAMP WHERE id = new.id;
END;
