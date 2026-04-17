-- migration_007: switch to Oxapay payment provider
-- Run in Supabase Dashboard -> SQL Editor

ALTER TABLE payments ADD COLUMN IF NOT EXISTS oxapay_track_id text;

CREATE INDEX IF NOT EXISTS idx_payments_oxapay_track_id ON payments(oxapay_track_id);

ALTER TABLE payments ALTER COLUMN provider SET DEFAULT 'oxapay';
