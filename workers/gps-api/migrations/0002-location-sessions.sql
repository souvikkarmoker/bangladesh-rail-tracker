-- Apply only after backing up the production D1 database.
-- Existing reports are intentionally left without a session_id and will not be
-- displayed as active live locations after the new Worker is deployed.
ALTER TABLE location_reports ADD COLUMN session_id TEXT;

CREATE TABLE IF NOT EXISTS location_sessions (
  session_id TEXT PRIMARY KEY,
  train_key TEXT NOT NULL,
  train_label TEXT NOT NULL,
  started_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  ended_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_location_sessions_active
  ON location_sessions(train_key, ended_at, last_seen_at);

CREATE INDEX IF NOT EXISTS idx_location_reports_session_time
  ON location_reports(session_id, reported_at);
