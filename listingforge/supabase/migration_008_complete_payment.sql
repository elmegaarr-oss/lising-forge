-- Migration 008: atomic payment completion function
-- Prevents double-crediting via race condition between webhook and polling.
-- Returns TRUE if payment was completed successfully, FALSE if already done.

CREATE OR REPLACE FUNCTION complete_payment(
  p_order_id  uuid,
  p_user_id   uuid,
  p_credits   int
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  rows_updated int;
BEGIN
  -- Atomically mark payment completed ONLY if it is still pending.
  -- If already completed, this UPDATE affects 0 rows.
  UPDATE payments
    SET status = 'completed', updated_at = now()
    WHERE id = p_order_id
      AND status IN ('pending', 'waiting', 'confirming', 'confirmed', 'sending')
      AND user_id = p_user_id;

  GET DIAGNOSTICS rows_updated = ROW_COUNT;

  IF rows_updated = 0 THEN
    -- Already completed or wrong user — do nothing
    RETURN false;
  END IF;

  -- Atomically add credits (no SELECT needed, avoids TOCTOU)
  UPDATE profiles
    SET credits = credits + p_credits
    WHERE id = p_user_id;

  RETURN true;
END;
$$;

-- Add updated_at to payments if it doesn't exist yet
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'payments' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE payments ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Auto-expire pending payments older than 24 hours (optional cleanup)
-- Run via pg_cron or manually:
-- UPDATE payments SET status = 'expired' WHERE status = 'pending' AND created_at < now() - interval '24 hours';
