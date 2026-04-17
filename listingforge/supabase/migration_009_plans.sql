-- migration_009: add plan_id to payments for subscription tracking
-- Run in Supabase SQL Editor

ALTER TABLE payments ADD COLUMN IF NOT EXISTS plan_id text;

-- Index for faster plan lookups
CREATE INDEX IF NOT EXISTS payments_plan_id_idx ON payments(plan_id) WHERE plan_id IS NOT NULL;

-- View: monthly revenue by plan
CREATE OR REPLACE VIEW monthly_revenue AS
SELECT
  date_trunc('month', created_at) AS month,
  package_id,
  COUNT(*) AS payment_count,
  SUM(credits) AS credits_sold,
  SUM(amount_usd) AS revenue_usd
FROM payments
WHERE status = 'completed'
GROUP BY 1, 2
ORDER BY 1 DESC, 4 DESC;
