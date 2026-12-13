-- Passe para o Concurso 16.2 — precos e duracoes comerciais, promocao unica por email.
-- Executar SOMENTE APOS 0001_passe_core.sql, uma vez, no banco de producao.
ALTER TABLE products ADD COLUMN offer_type TEXT;
ALTER TABLE products ADD COLUMN price_cents INTEGER;
ALTER TABLE products ADD COLUMN duration_months INTEGER;
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_offer_type ON products(offer_type) WHERE offer_type IS NOT NULL;
CREATE TABLE IF NOT EXISTS promo_redemptions (
 customer_email TEXT PRIMARY KEY NOT NULL,
 order_id TEXT NOT NULL UNIQUE,
 redeemed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_promo_order ON promo_redemptions(order_id);
UPDATE audit_state SET schema_version=2 WHERE id=1;
