-- Events people create, and who is going. RSVPs can also point at the app's
-- built-in sample events, so their keys are plain text rather than foreign keys.
CREATE TABLE events (
  id          TEXT PRIMARY KEY,
  creator_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nest_key    TEXT,
  data        JSONB NOT NULL CHECK (pg_column_size(data) <= 3500000),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);
CREATE INDEX events_created_idx ON events (created_at DESC) WHERE deleted_at IS NULL;

CREATE TABLE event_rsvps (
  event_key  TEXT NOT NULL,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (event_key, user_id)
);
CREATE INDEX event_rsvps_user_idx ON event_rsvps (user_id);
