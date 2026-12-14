const HORA = 3_600_000;
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

function responder(dados, status, origem) {
  return new Response(dados === null ? null : JSON.stringify(dados), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Vary": "Origin",
      "X-Content-Type-Options": "nosniff",
      ...(origem ? {
        "Access-Control-Allow-Origin": origem,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
      } : {}),
    },
  });
}

async function lerCorpo(request) {
  if (!request.body) throw new Error("Corpo ausente");
  const reader = request.body.getReader();
  const partes = [];
  let tamanho = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      tamanho += value.byteLength;
      if (tamanho > 256) { await reader.cancel(); throw new Error("Corpo muito grande"); }
      partes.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(tamanho);
  let posicao = 0;
  for (const parte of partes) { bytes.set(parte, posicao); posicao += parte.byteLength; }
  const dados = JSON.parse(new TextDecoder().decode(bytes));
  if (!dados || Object.keys(dados).length !== 1 || !UUID.test(dados.sessao)) throw new Error("Sessão inválida");
  return dados.sessao.toLowerCase();
}

async function resumir(db, agora) {
  const inicio = Math.floor(agora / HORA) * HORA - 23 * HORA;
  const [total, horas, recentes, totalOrigens, paises, cidades] = await db.batch([
    db.prepare("SELECT total FROM totais WHERE id = 1"),
    db.prepare("SELECT inicio, total FROM horas WHERE inicio >= ? AND inicio <= ? ORDER BY inicio").bind(inicio, agora),
    db.prepare("SELECT pais, cidade, (criada_em / 3600000) * 3600000 AS hora FROM sessoes WHERE criada_em >= ? ORDER BY criada_em DESC LIMIT 4").bind(agora - 24 * HORA),
    db.prepare("SELECT COALESCE(SUM(total), 0) AS total FROM origens_visitas"),
    db.prepare("SELECT NULLIF(pais, '') AS pais, SUM(total) AS total FROM origens_visitas GROUP BY pais ORDER BY total DESC, pais LIMIT 10"),
    db.prepare("SELECT NULLIF(pais, '') AS pais, NULLIF(cidade, '') AS cidade, total FROM origens_visitas ORDER BY total DESC, pais, cidade LIMIT 10"),
  ]);
  const porHora = new Map(horas.results.map(h => [h.inicio, h.total]));
  const faixas = Array.from({ length: 24 }, (_, i) => ({
    inicio: new Date(inicio + i * HORA).toISOString(), total: porHora.get(inicio + i * HORA) ?? 0,
  }));
  return {
    total: total.results[0].total,
    ultimas24h: faixas.reduce((soma, h) => soma + h.total, 0),
    horas: faixas,
    recentes: recentes.results.map(r => ({ pais: r.pais, cidade: r.cidade, hora: new Date(r.hora).toISOString() })),
    origens: {
      total: totalOrigens.results[0].total,
      paises: paises.results,
      cidades: cidades.results,
    },
    geradoEm: new Date(agora).toISOString(),
  };
}

export default {
  async fetch(request, env) {
    const origem = request.headers.get("Origin");
    const permitidas = (env.ORIGENS_PERMITIDAS ?? "").split(",").map(o => o.trim()).filter(Boolean);
    if (!origem || !permitidas.includes(origem)) return responder({ erro: "Origem não permitida" }, 403);
    const caminho = new URL(request.url).pathname;
    if (!["/visitas", "/sessao"].includes(caminho)) return responder({ erro: "Não encontrado" }, 404, origem);
    if (request.method === "OPTIONS") return responder(null, 204, origem);
    if (caminho === "/sessao") {
      if (request.method !== "GET") return responder({ erro: "Método não permitido" }, 405, origem);
      // Devolve IP e país desta requisição apenas para quem a fez. Não acessa o D1.
      // O IPv6 original tem prioridade quando a Cloudflare usa Pseudo IPv4.
      const ip = request.headers.get("CF-Connecting-IPv6") ?? request.headers.get("CF-Connecting-IP");
      const pais = /^[A-Z]{2}$/.test(request.cf?.country ?? "") && request.cf.country !== "XX" ? request.cf.country : null;
      return responder({ ip, pais }, 200, origem);
    }
    if (!["GET", "POST"].includes(request.method)) return responder({ erro: "Método não permitido" }, 405, origem);
    if (!env.DB) return responder({ erro: "Serviço não configurado" }, 503, origem);
    if (env.LIMITE_VISITAS) {
      try {
        // Chave diária no limitador; IP e chave não são gravados no D1.
        const ip = request.headers.get("CF-Connecting-IPv6") ?? request.headers.get("CF-Connecting-IP") ?? "sem-ip";
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${new Date().toISOString().slice(0, 10)}:${ip}`));
        const key = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
        const { success } = await env.LIMITE_VISITAS.limit({ key });
        if (!success) {
          const resposta = responder({ erro: "Muitas requisições. Tente novamente em um minuto." }, 429, origem);
          resposta.headers.set("Retry-After", "60");
          return resposta;
        }
      } catch { return responder({ erro: "Serviço temporariamente indisponível" }, 503, origem); }
    }
    let sessao;
    if (request.method === "POST") {
      if (request.headers.get("Content-Type")?.split(";")[0].trim() !== "application/json") return responder({ erro: "Use JSON" }, 415, origem);
      try { sessao = await lerCorpo(request); }
      catch { return responder({ erro: "Sessão inválida" }, 400, origem); }
    }
    try {
      const agora = Date.now();
      if (sessao) {
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sessao));
        const chave = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
        const pais = /^[A-Z]{2}$/.test(request.cf?.country ?? "") ? request.cf.country : null;
        const cidade = typeof request.cf?.city === "string" ? request.cf.city.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 80) : null;
        await env.DB.prepare("INSERT OR IGNORE INTO sessoes (chave, criada_em, pais, cidade) VALUES (?, ?, ?, ?)").bind(chave, agora, pais, cidade).run();
      }
      return responder(await resumir(env.DB, agora), 200, origem);
    } catch { return responder({ erro: "Não foi possível consultar as visitas" }, 503, origem); }
  },
  async scheduled(_evento, env) {
    const agora = Date.now();
    // Os totais em origens_visitas permanecem após a remoção dos registros individuais.
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessoes WHERE criada_em < ?").bind(agora - 48 * HORA),
      env.DB.prepare("DELETE FROM horas WHERE inicio < ?").bind(agora - 30 * 24 * HORA),
    ]);
  },
};
