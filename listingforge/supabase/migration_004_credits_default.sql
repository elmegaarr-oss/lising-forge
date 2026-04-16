-- Reduce default free credits from 5 to 3
-- Run in Supabase SQL Editor

-- Update the default value for new signups
ALTER TABLE profiles ALTER COLUMN credits SET DEFAULT 3;

-- Update the trigger function to give 3 credits to new users
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO profiles (id, credits) VALUES (new.id, 3);
  RETURN new;
END;
$$;
