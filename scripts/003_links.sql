-- Payment links for each merchant
CREATE TABLE IF NOT EXISTS links (
  id           SERIAL PRIMARY KEY,
  merchant_id  INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  slug         TEXT NOT NULL UNIQUE,
  amount       NUMERIC(18,8) NOT NULL CHECK (amount > 0),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Useful index when listing a merchant's links
CREATE INDEX IF NOT EXISTS idx_links_merchant ON links(merchant_id);
