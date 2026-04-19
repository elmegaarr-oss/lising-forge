-- migration_014: abuse protection fields in profiles

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS registration_ip TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS abuse_flag BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS free_credits_given INT NOT NULL DEFAULT 3;

COMMENT ON COLUMN profiles.registration_ip  IS 'IP address at first login/confirm, for abuse detection';
COMMENT ON COLUMN profiles.abuse_flag       IS 'TRUE = suspected multi-account abuser, credits zeroed';
COMMENT ON COLUMN profiles.free_credits_given IS 'How many free credits this account received (audit trail)';

-- Index for fast IP lookups
CREATE INDEX IF NOT EXISTS profiles_registration_ip_idx ON profiles (registration_ip);
