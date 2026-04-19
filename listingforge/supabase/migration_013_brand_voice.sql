-- migration_013: brand_voice column in profiles
-- Stores analysed brand voice as JSONB: { tone, vocabulary, patterns, examples }

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS brand_voice JSONB DEFAULT NULL;

COMMENT ON COLUMN profiles.brand_voice IS
  'AI-extracted brand voice profile: { tone, vocabulary: string[], patterns: string[], summary: string }';
