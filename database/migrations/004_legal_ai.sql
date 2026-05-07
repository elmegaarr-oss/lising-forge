-- ═══════════════════════════════════════════════════════════════
-- 004: Legal AI
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS legal_ai.contracts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contract_type TEXT NOT NULL CHECK (contract_type IN ('nda','employment','service_agreement')),
  party_a       TEXT NOT NULL,
  party_b       TEXT NOT NULL,
  conditions    TEXT,
  contract_text TEXT,
  risks         TEXT,
  status        TEXT DEFAULT 'draft',
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE legal_ai.contracts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own contracts" ON legal_ai.contracts FOR ALL USING (auth.uid()=user_id);
CREATE INDEX ON legal_ai.contracts(user_id);
