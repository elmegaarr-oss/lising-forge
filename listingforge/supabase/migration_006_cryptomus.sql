-- migration_006: switch payment provider to Cryptomus
-- Run in Supabase Dashboard -> SQL Editor

-- Add Cryptomus UUID column for payment tracking
ALTER TABLE payments ADD COLUMN IF NOT EXISTS cryptomus_uuid text;

-- Index for fast webhook lookups
CREATE INDEX IF NOT EXISTS idx_payments_cryptomus_uuid ON payments(cryptomus_uuid);

-- Update default provider for new payments
ALTER TABLE payments ALTER COLUMN provider SET DEFAULT 'cryptomus';
