-- migration_005: extend payments table for crypto payment tracking
ALTER TABLE payments ADD COLUMN IF NOT EXISTS nowpayments_id text;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS pay_address text;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS pay_amount numeric;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS pay_currency text DEFAULT 'usdttrc20';
ALTER TABLE payments ADD COLUMN IF NOT EXISTS expires_at timestamptz;

-- index for fast lookup by nowpayments_id (webhook lookups)
CREATE INDEX IF NOT EXISTS idx_payments_nowpayments_id ON payments(nowpayments_id);
