-- Profile customisations from the app (frame, links, achievements, theme...)
-- kept as one JSON document per person; core fields stay in real columns.
ALTER TABLE users
  ADD COLUMN profile_settings JSONB NOT NULL DEFAULT '{}'::jsonb
  CHECK (pg_column_size(profile_settings) <= 1500000);
