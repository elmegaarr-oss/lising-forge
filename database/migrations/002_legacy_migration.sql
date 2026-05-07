-- ═══════════════════════════════════════════════════════════════
-- 002: Legacy Code Migration
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS legacy_migration.projects (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title         TEXT DEFAULT 'Untitled',
  source_lang   TEXT NOT NULL,
  target_lang   TEXT NOT NULL,
  source_code   TEXT NOT NULL,
  migrated_code TEXT,
  explanation   TEXT,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','done','error')),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS legacy_migration.migration_history (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES legacy_migration.projects(id) ON DELETE CASCADE,
  action     TEXT NOT NULL,
  detail     TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE legacy_migration.projects         ENABLE ROW LEVEL SECURITY;
ALTER TABLE legacy_migration.migration_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own projects" ON legacy_migration.projects FOR ALL USING (auth.uid()=user_id);
CREATE POLICY "own history"  ON legacy_migration.migration_history FOR ALL
  USING (EXISTS (SELECT 1 FROM legacy_migration.projects p WHERE p.id=project_id AND p.user_id=auth.uid()));

CREATE INDEX ON legacy_migration.projects(user_id);
