-- Passe para o Concurso 16.5 — validação de webhook sem aceitar novos pagamentos.
-- active=1 permite processar o produto licenciado; sales_enabled=0 mantém checkout oculto no catálogo.
ALTER TABLE products ADD COLUMN sales_enabled INTEGER NOT NULL DEFAULT 0 CHECK(sales_enabled IN (0,1));
UPDATE audit_state SET schema_version=3 WHERE id=1;
