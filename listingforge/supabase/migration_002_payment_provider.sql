-- Migration 002: add provider column to payments table
-- Run this in Supabase Dashboard → SQL Editor before deploying Lemon Squeezy

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 'nowpayments';

-- Optional index for filtering by provider
CREATE INDEX IF NOT EXISTS payments_provider_idx ON payments (provider);
