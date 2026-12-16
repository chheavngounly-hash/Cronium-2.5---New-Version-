-- Progress on Earn Nests missions and feed milestones, so it follows the account.
ALTER TABLE users
  ADD COLUMN rewards_state JSONB NOT NULL DEFAULT '{}'::jsonb
  CHECK (pg_column_size(rewards_state) <= 200000);
