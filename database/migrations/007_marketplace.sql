-- ═══════════════════════════════════════════════════════════════
-- 007: Marketplace
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS marketplace.listings (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type               TEXT NOT NULL CHECK (type IN ('prompt','agent')),
  title              TEXT NOT NULL,
  description        TEXT NOT NULL,
  demo_input         TEXT,
  demo_output        TEXT,
  price              DECIMAL(10,2) NOT NULL DEFAULT 0,
  currency           TEXT NOT NULL DEFAULT 'USD',
  status             TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','draft','archived')),
  agent_api_endpoint TEXT,
  prompt_text        TEXT,
  preview_enabled    BOOLEAN DEFAULT TRUE,
  created_at         TIMESTAMPTZ DEFAULT NOW(),
  updated_at         TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS marketplace.orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id          UUID NOT NULL REFERENCES marketplace.listings(id) ON DELETE CASCADE,
  buyer_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount              DECIMAL(10,2) NOT NULL,
  status              TEXT NOT NULL DEFAULT 'awaiting_payment'
                        CHECK (status IN ('awaiting_payment','pending','completed','refunded')),
  payment_invoice_id  TEXT,
  agent_request_input TEXT,
  agent_response_output TEXT,
  buyer_confirmed_at  TIMESTAMPTZ,
  seller_paid_at      TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS marketplace.agent_executions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id         UUID NOT NULL REFERENCES marketplace.orders(id) ON DELETE CASCADE,
  request_json     JSONB DEFAULT '{}',
  response_json    JSONB DEFAULT '{}',
  execution_time_ms INT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE marketplace.listings         ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.orders           ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.agent_executions ENABLE ROW LEVEL SECURITY;

-- Listings: public read for active, sellers manage own
CREATE POLICY "public read listings"  ON marketplace.listings FOR SELECT USING (status='active');
CREATE POLICY "sellers manage own"    ON marketplace.listings FOR ALL   USING (auth.uid()=seller_id);

-- Orders: buyers and sellers see their own
CREATE POLICY "own orders buyer"  ON marketplace.orders FOR ALL USING (auth.uid()=buyer_id);
CREATE POLICY "seller sees orders" ON marketplace.orders FOR SELECT
  USING (EXISTS (SELECT 1 FROM marketplace.listings l WHERE l.id=listing_id AND l.seller_id=auth.uid()));

CREATE POLICY "order executions" ON marketplace.agent_executions FOR ALL
  USING (EXISTS (SELECT 1 FROM marketplace.orders o WHERE o.id=order_id AND o.buyer_id=auth.uid()));

CREATE INDEX ON marketplace.listings(seller_id);
CREATE INDEX ON marketplace.listings(type);
CREATE INDEX ON marketplace.orders(buyer_id);
CREATE INDEX ON marketplace.orders(listing_id);
CREATE INDEX ON marketplace.orders(payment_invoice_id);
