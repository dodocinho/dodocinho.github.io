CREATE TABLE sessoes (
  chave TEXT PRIMARY KEY,
  criada_em INTEGER NOT NULL,
  pais TEXT,
  cidade TEXT
);
CREATE INDEX sessoes_por_data ON sessoes(criada_em DESC);
CREATE TABLE totais (id INTEGER PRIMARY KEY CHECK (id = 1), total INTEGER NOT NULL DEFAULT 0);
INSERT INTO totais (id, total) VALUES (1, 0);
CREATE TABLE horas (inicio INTEGER PRIMARY KEY, total INTEGER NOT NULL);

-- INSERT OR IGNORE torna recargas e tentativas repetidas idempotentes.
-- O trigger e a sessão são gravados na mesma transação pelo SQLite/D1.
CREATE TRIGGER contar_sessao AFTER INSERT ON sessoes BEGIN
  UPDATE totais SET total = total + 1 WHERE id = 1;
  INSERT INTO horas (inicio, total) VALUES ((NEW.criada_em / 3600000) * 3600000, 1)
    ON CONFLICT(inicio) DO UPDATE SET total = total + 1;
END;
