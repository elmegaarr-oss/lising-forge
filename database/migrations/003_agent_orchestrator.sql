-- ═══════════════════════════════════════════════════════════════
-- 003: AI Agent Orchestrator
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS agent_orchestrator.agents (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  api_key     TEXT NOT NULL UNIQUE DEFAULT gen_random_uuid()::TEXT,
  permissions JSONB NOT NULL DEFAULT '{"max_spend_per_month":10,"allowed_actions":["read","write"]}',
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_orchestrator.agent_executions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id   UUID NOT NULL REFERENCES agent_orchestrator.agents(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action     TEXT NOT NULL,
  input      JSONB DEFAULT '{}',
  output     JSONB DEFAULT '{}',
  status     TEXT DEFAULT 'completed',
  duration_ms INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE agent_orchestrator.agents           ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_orchestrator.agent_executions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own agents"     ON agent_orchestrator.agents           FOR ALL USING (auth.uid()=user_id);
CREATE POLICY "own executions" ON agent_orchestrator.agent_executions FOR ALL USING (auth.uid()=user_id);

CREATE INDEX ON agent_orchestrator.agents(user_id);
CREATE INDEX ON agent_orchestrator.agent_executions(agent_id);
