-- ═══════════════════════════════════════════════════════════════
-- 006: RLScraft
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS rlscraft.schemas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  schema_json JSONB NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rlscraft.generated_policies (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schema_id  UUID NOT NULL REFERENCES rlscraft.schemas(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sql_output TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE rlscraft.schemas           ENABLE ROW LEVEL SECURITY;
ALTER TABLE rlscraft.generated_policies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own schemas"   ON rlscraft.schemas           FOR ALL USING (auth.uid()=user_id);
CREATE POLICY "own policies"  ON rlscraft.generated_policies FOR ALL USING (auth.uid()=user_id);

CREATE INDEX ON rlscraft.schemas(user_id);
CREATE INDEX ON rlscraft.generated_policies(schema_id);
