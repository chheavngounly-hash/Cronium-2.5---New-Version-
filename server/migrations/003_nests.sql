-- Nests (servers) and their channels.
-- The app's nest catalogue lives in the front end, so the server keeps each
-- person's joined nests with a snapshot of the nest as they saw it, and saves
-- channel messages so everyone in the same nest sees the same conversation.
CREATE TABLE nest_members (
  nest_key   TEXT NOT NULL,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  data       JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (pg_column_size(data) <= 300000),
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (nest_key, user_id)
);
CREATE INDEX nest_members_user_idx ON nest_members (user_id, joined_at DESC);

-- Set once the person's starting nests have been saved, so leaving every nest sticks.
ALTER TABLE users ADD COLUMN nests_initialized_at TIMESTAMPTZ;

-- Channel conversations reuse the message tables.
ALTER TABLE conversations
  ADD COLUMN kind TEXT NOT NULL DEFAULT 'direct' CHECK (kind IN ('direct', 'channel')),
  ADD COLUMN nest_key TEXT,
  ADD COLUMN channel_key TEXT;
CREATE UNIQUE INDEX conversations_channel_idx ON conversations (nest_key, channel_key) WHERE kind = 'channel';
