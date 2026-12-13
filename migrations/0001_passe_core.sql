-- Passe para o Concurso — D1, © 2026 Nailson Rodrigues de Lima.
-- Banco privado. Não disponibilizar via Data API pública.
CREATE TABLE IF NOT EXISTS products (
  product_id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  duration_days INTEGER NOT NULL CHECK(duration_days BETWEEN 1 AND 730),
  checkout_url TEXT NOT NULL CHECK(checkout_url LIKE 'https://pay.kiwify.com.br/%'),
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
);
CREATE TABLE IF NOT EXISTS licenses (
  order_id TEXT PRIMARY KEY NOT NULL,
  customer_email TEXT NOT NULL,
  product_id TEXT NOT NULL REFERENCES products(product_id),
  status TEXT NOT NULL CHECK(status IN ('active','canceled','late','refunded','chargeback')),
  valid_until TEXT NOT NULL,
  last_event_at TEXT NOT NULL,
  last_event_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_licenses_email_valid ON licenses(customer_email, status, valid_until);
CREATE TABLE IF NOT EXISTS payment_events (
  event_id TEXT PRIMARY KEY NOT NULL,
  order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_at TEXT NOT NULL,
  received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_payment_events_order ON payment_events(order_id);
CREATE TABLE IF NOT EXISTS terms_acceptance (
  uid TEXT NOT NULL,
  terms_version TEXT NOT NULL,
  accepted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(uid, terms_version)
);
CREATE TABLE IF NOT EXISTS audit_state (
  id INTEGER PRIMARY KEY CHECK(id=1),
  schema_version INTEGER NOT NULL
);
INSERT OR IGNORE INTO audit_state(id,schema_version) VALUES (1,1);
