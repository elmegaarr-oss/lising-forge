-- ═══════════════════════════════════════════════════════════════
-- 005: Devlog
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS devlog.repositories (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  github_url   TEXT NOT NULL,
  slug         TEXT NOT NULL UNIQUE,
  name         TEXT,
  description  TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS devlog.changelogs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  repo_id     UUID NOT NULL REFERENCES devlog.repositories(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  version     TEXT,
  content     TEXT NOT NULL,
  is_published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS devlog.subscribers (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  repo_id    UUID NOT NULL REFERENCES devlog.repositories(id) ON DELETE CASCADE,
  email      TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (repo_id, email)
);

ALTER TABLE devlog.repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE devlog.changelogs   ENABLE ROW LEVEL SECURITY;
ALTER TABLE devlog.subscribers  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own repos"  ON devlog.repositories FOR ALL USING (auth.uid()=user_id);
CREATE POLICY "own changelogs" ON devlog.changelogs FOR ALL USING (auth.uid()=user_id);
CREATE POLICY "anyone subscribes" ON devlog.subscribers FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "owner sees subs"   ON devlog.subscribers FOR SELECT
  USING (EXISTS (SELECT 1 FROM devlog.repositories r WHERE r.id=repo_id AND r.user_id=auth.uid()));

CREATE INDEX ON devlog.repositories(user_id);
CREATE INDEX ON devlog.changelogs(repo_id);
CREATE INDEX ON devlog.subscribers(repo_id);
