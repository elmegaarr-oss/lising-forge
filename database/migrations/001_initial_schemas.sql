-- ═══════════════════════════════════════════════════════════════
-- 001: Core schemas + public tables
-- ═══════════════════════════════════════════════════════════════
CREATE SCHEMA IF NOT EXISTS legacy_migration;
CREATE SCHEMA IF NOT EXISTS agent_orchestrator;
CREATE SCHEMA IF NOT EXISTS legal_ai;
CREATE SCHEMA IF NOT EXISTS devlog;
CREATE SCHEMA IF NOT EXISTS rlscraft;
CREATE SCHEMA IF NOT EXISTS marketplace;

-- profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT,
  full_name  TEXT,
  is_admin   BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- subscriptions
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service      TEXT NOT NULL, -- legacy_migration|agent_orchestrator|legal_ai|devlog|rlscraft|marketplace
  plan         TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro','enterprise')),
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled','expired')),
  expires_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, service)
);

-- transactions
CREATE TABLE IF NOT EXISTS public.transactions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service         TEXT NOT NULL,
  plan            TEXT NOT NULL,
  amount_usd      DECIMAL(10,2) NOT NULL,
  invoice_id      TEXT,        -- NOWPayments invoice id
  payment_status  TEXT NOT NULL DEFAULT 'pending',
  metadata        JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  paid_at         TIMESTAMPTZ
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, email) VALUES (NEW.id, NEW.email) ON CONFLICT DO NOTHING;
  -- Default free subscriptions
  INSERT INTO public.subscriptions (user_id, service, plan)
  SELECT NEW.id, s, 'free' FROM unnest(ARRAY[
    'legacy_migration','agent_orchestrator','legal_ai','devlog','rlscraft','marketplace'
  ]) s ON CONFLICT DO NOTHING;
  RETURN NEW;
END;$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS
ALTER TABLE public.profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own profile"       ON public.profiles    FOR ALL USING (auth.uid()=id);
CREATE POLICY "own subscriptions" ON public.subscriptions FOR ALL USING (auth.uid()=user_id);
CREATE POLICY "own transactions"  ON public.transactions  FOR ALL USING (auth.uid()=user_id);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user  ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_invoice ON public.transactions(invoice_id);
