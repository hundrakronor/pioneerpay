CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  pi_uid TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE,
  display_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS merchants (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  business_name TEXT,
  kyc_flag BOOLEAN DEFAULT FALSE
);
CREATE TABLE IF NOT EXISTS payment_links (
  id BIGSERIAL PRIMARY KEY,
  merchant_id BIGINT REFERENCES merchants(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  title TEXT,
  amount NUMERIC(20,8),
  one_time BOOLEAN DEFAULT FALSE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS payments (
  id BIGSERIAL PRIMARY KEY,
  link_id BIGINT REFERENCES payment_links(id) ON DELETE SET NULL,
  payer_pi_uid TEXT,
  amount NUMERIC(20,8) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING','CONFIRMED','CANCELLED','ERROR')),
  txid TEXT,
  memo TEXT,
  pi_payment_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  confirmed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_links_slug ON payment_links(slug);
