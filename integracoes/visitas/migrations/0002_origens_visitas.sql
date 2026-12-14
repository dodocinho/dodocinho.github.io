-- Totais acumulados, sem identificadores de sessão ou horários individuais.
-- Strings vazias representam localização desconhecida e permitem uma chave única.
CREATE TABLE origens_visitas (
  pais TEXT NOT NULL,
  cidade TEXT NOT NULL,
  total INTEGER NOT NULL CHECK (total >= 0),
  PRIMARY KEY (pais, cidade)
) WITHOUT ROWID;

-- Aproveita as sessões ainda disponíveis ao atualizar um banco existente.
-- Localizações de sessões já apagadas não podem ser recuperadas.
INSERT INTO origens_visitas (pais, cidade, total)
SELECT COALESCE(pais, ''), COALESCE(NULLIF(TRIM(cidade), ''), ''), COUNT(*)
FROM sessoes
GROUP BY COALESCE(pais, ''), COALESCE(NULLIF(TRIM(cidade), ''), '');

-- Executa apenas quando uma sessão é realmente inserida: recargas ignoradas
-- por INSERT OR IGNORE não aumentam os totais. A gravação é atômica com a sessão.
CREATE TRIGGER contar_origem_sessao AFTER INSERT ON sessoes BEGIN
  INSERT INTO origens_visitas (pais, cidade, total)
  VALUES (COALESCE(NEW.pais, ''), COALESCE(NULLIF(TRIM(NEW.cidade), ''), ''), 1)
  ON CONFLICT(pais, cidade) DO UPDATE SET total = total + 1;
END;
