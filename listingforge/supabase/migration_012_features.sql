-- Migration 012: welcome email flag + history index

-- Track whether welcome email was already sent (prevent duplicate sends)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS welcome_sent boolean NOT NULL DEFAULT false;

-- Better index for history page (user + recency)
CREATE INDEX IF NOT EXISTS idx_generations_history
  ON generations(user_id, created_at DESC);

-- Store generation title separately for fast history display
-- (extracted from output->>'title' at query time, no schema change needed)
