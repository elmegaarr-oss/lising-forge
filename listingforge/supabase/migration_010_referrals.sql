-- migration_010: referral program
-- Run in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS referrals (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id  uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referred_id  uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  credited     boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS referrals_referrer_idx ON referrals(referrer_id);

-- Atomic referral claim function
CREATE OR REPLACE FUNCTION claim_referral(p_referrer_id uuid, p_referred_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE rows_inserted int;
BEGIN
  -- Prevent self-referral
  IF p_referrer_id = p_referred_id THEN RETURN false; END IF;

  -- Insert referral record (unique constraint on referred_id prevents duplicates)
  INSERT INTO referrals (referrer_id, referred_id, credited)
  VALUES (p_referrer_id, p_referred_id, true)
  ON CONFLICT (referred_id) DO NOTHING;

  GET DIAGNOSTICS rows_inserted = ROW_COUNT;
  IF rows_inserted = 0 THEN RETURN false; END IF;

  -- Credit both users +5 credits
  UPDATE profiles SET credits = credits + 5 WHERE id = p_referrer_id;
  UPDATE profiles SET credits = credits + 5 WHERE id = p_referred_id;

  RETURN true;
END; $$;
