-- migration_011: Telegram bot integration
-- Run in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS telegram_connections (
  telegram_id   bigint PRIMARY KEY,
  user_id       uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  platform      text NOT NULL DEFAULT 'amazon',
  language      text NOT NULL DEFAULT 'English',
  connected_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS telegram_user_idx ON telegram_connections(user_id);

-- One-time connect tokens (expire in 15 min)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS telegram_token      text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS telegram_token_exp  timestamptz;
