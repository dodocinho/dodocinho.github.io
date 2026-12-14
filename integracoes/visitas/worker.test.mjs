import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import worker from "./worker.mjs";

// Executa o SQL real em SQLite. O adaptador só reproduz a interface do binding D1.
const pastaMigracoes = new URL("./migrations/", import.meta.url);
const migracoes = readdirSync(pastaMigracoes).filter(nome => nome.endsWith(".sql")).sort();
function aplicarMigracao(sqlite, arquivo) {
  sqlite.exec(readFileSync(new URL(arquivo, pastaMigracoes), "utf8"));
}

function ambiente(quantidadeMigracoes = migracoes.length) {
  const sqlite = new DatabaseSync(":memory:");
  migracoes.slice(0, quantidadeMigracoes).forEach(arquivo => aplicarMigracao(sqlite, arquivo));
  function preparar(sql, parametros = []) {
    return {
      bind: (...valores) => preparar(sql, valores),
      run: async () => sqlite.prepare(sql).run(...parametros),
      executar: () => ({ results: sql.trim().startsWith("SELECT") ? sqlite.prepare(sql).all(...parametros) : (sqlite.prepare(sql).run(...parametros), []) }),
    };
  }
  return {
    sqlite,
    env: {
      ORIGENS_PERMITIDAS: "https://portfolio.example",
      DB: {
        prepare: preparar,
        async batch(comandos) {
          sqlite.exec("BEGIN");
          try { const dados = comandos.map(c => c.executar()); sqlite.exec("COMMIT"); return dados; }
          catch (e) { sqlite.exec("ROLLBACK"); throw e; }
        },
      },
    },
  };
}
function requisicao({ metodo = "POST", sessao = crypto.randomUUID(), origem = "https://portfolio.example", corpo, cf = { country: "BR", city: "Florianópolis" }, caminho = "/visitas", tipo = "application/json" } = {}) {
  const request = new Request(`https://visitas.example${caminho}`, {
    method: metodo, headers: { Origin: origem, "Content-Type": tipo, "CF-Connecting-IP": "192.0.2.1" },
    ...(!["GET", "OPTIONS"].includes(metodo) ? { body: corpo ?? JSON.stringify({ sessao }) } : {}),
  });
  Object.defineProperty(request, "cf", { value: cf });
  return request;
}

test("sessões distintas contam; recargas concorrentes não duplicam; GET não registra", async () => {
  const { env, sqlite } = ambiente();
  try {
    const id = crypto.randomUUID();
    const repetidas = await Promise.all(Array.from({ length: 8 }, () => worker.fetch(requisicao({ sessao: id }), env)));
    assert.ok(repetidas.every(r => r.status === 200));
    await worker.fetch(requisicao(), env);
    const resposta = await worker.fetch(requisicao({ metodo: "GET" }), env);
    const dados = await resposta.json();
    assert.equal(dados.total, 2); assert.equal(dados.ultimas24h, 2); assert.equal(dados.horas.length, 24);
    assert.equal(dados.horas.reduce((s, h) => s + h.total, 0), 2);
    assert.equal(dados.recentes.length, 2); assert.equal(dados.recentes[0].cidade, "Florianópolis");
    assert.deepEqual(dados.origens, {
      total: 2, paises: [{ pais: "BR", total: 2 }], cidades: [{ pais: "BR", cidade: "Florianópolis", total: 2 }],
    });
    assert.equal(resposta.headers.get("Access-Control-Allow-Origin"), "https://portfolio.example");
    const publico = JSON.stringify(dados);
    assert.ok(!publico.includes(id)); assert.ok(!publico.includes("192.0.2.1")); assert.ok(!publico.includes("chave"));
    assert.ok(dados.recentes.every(r => r.hora.endsWith(":00:00.000Z")));
    assert.deepEqual(sqlite.prepare("PRAGMA table_info(sessoes)").all().map(c => c.name), ["chave", "criada_em", "pais", "cidade"]);
  } finally { sqlite.close(); }
});

test("retém totais após limpeza, limita a janela horária e tolera localização ausente", async () => {
  const { env, sqlite } = ambiente();
  try {
    const antiga = Date.now() - 35 * 24 * 3_600_000;
    sqlite.prepare("INSERT INTO sessoes VALUES (?, ?, ?, ?)").run("antiga", antiga, "BR", "Florianópolis");
    await worker.fetch(requisicao({ cf: {} }), env);
    await worker.scheduled({}, env);
    const dados = await (await worker.fetch(requisicao({ metodo: "GET" }), env)).json();
    assert.equal(dados.total, 2); assert.equal(dados.ultimas24h, 1); assert.equal(dados.recentes.length, 1);
    assert.equal(dados.recentes[0].pais, null); assert.equal(dados.recentes[0].cidade, null);
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM sessoes").get().n, 1);
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM horas").get().n, 1);
  } finally { sqlite.close(); }
});

test("recusa origens, métodos e corpos inválidos antes de gravar", async () => {
  const { env, sqlite } = ambiente();
  try {
    for (const [opcoes, status] of [
      [{ origem: "https://outro.example" }, 403], [{ origem: "null" }, 403],
      [{ caminho: "/outro" }, 404], [{ metodo: "DELETE" }, 405], [{ tipo: "text/plain" }, 415],
      [{ corpo: "{" }, 400], [{ sessao: "x' OR 1=1" }, 400], [{ corpo: "x".repeat(300) }, 400],
      [{ corpo: JSON.stringify({ sessao: crypto.randomUUID(), ip: "192.0.2.1" }) }, 400],
    ]) assert.equal((await worker.fetch(requisicao(opcoes), env)).status, status);
    assert.equal((await worker.fetch(requisicao({ metodo: "OPTIONS" }), env)).status, 204);
    assert.equal(sqlite.prepare("SELECT total FROM totais").get().total, 0);
  } finally { sqlite.close(); }
});

test("banco indisponível retorna falha, sem números fictícios ou detalhes internos", async () => {
  const env = { ORIGENS_PERMITIDAS: "https://portfolio.example", DB: { prepare() { throw new Error("segredo interno"); } } };
  const resposta = await worker.fetch(requisicao(), env);
  assert.equal(resposta.status, 503);
  const corpo = await resposta.text();
  assert.ok(!corpo.includes("segredo")); assert.ok(!corpo.includes('"total"'));
});

test("limite de requisições bloqueia leitura e gravação antes de acessar o banco", async () => {
  const chaves = [];
  const env = {
    ORIGENS_PERMITIDAS: "https://portfolio.example",
    DB: { prepare() { throw new Error("Banco não deve ser acessado"); }, batch() { throw new Error("Banco não deve ser acessado"); } },
    LIMITE_VISITAS: { async limit({ key }) { chaves.push(key); return { success: false }; } },
  };
  for (const metodo of ["GET", "POST"]) {
    const resposta = await worker.fetch(requisicao({ metodo }), env);
    assert.equal(resposta.status, 429);
    assert.equal(resposta.headers.get("Retry-After"), "60");
    assert.equal(resposta.headers.get("Access-Control-Allow-Origin"), "https://portfolio.example");
  }
  assert.equal(chaves[0], chaves[1]);
  assert.match(chaves[0], /^[a-f0-9]{64}$/);
  const outro = requisicao();
  outro.headers.set("CF-Connecting-IP", "198.51.100.2");
  await worker.fetch(outro, env);
  assert.notEqual(chaves[0], chaves[2]);
  assert.equal((await worker.fetch(requisicao({ metodo: "OPTIONS" }), env)).status, 204);
  assert.equal(chaves.length, 3);
});

test("limitador permite visitas normais e falha sem registrar quando indisponível", async () => {
  const { env, sqlite } = ambiente();
  try {
    env.LIMITE_VISITAS = { async limit() { return { success: true }; } };
    assert.equal((await worker.fetch(requisicao(), env)).status, 200);
    env.LIMITE_VISITAS = { async limit() { throw new Error("detalhes internos"); } };
    const resposta = await worker.fetch(requisicao(), env);
    assert.equal(resposta.status, 503);
    assert.ok(!(await resposta.text()).includes("detalhes internos"));
    assert.equal(sqlite.prepare("SELECT total FROM totais").get().total, 1);
  } finally { sqlite.close(); }
});

test("IP é devolvido só à própria requisição, sem cache e sem acessar o banco", async () => {
  const env = { ORIGENS_PERMITIDAS: "https://portfolio.example", get DB() { throw new Error("/sessao não deve acessar D1"); } };
  const primeira = requisicao({ metodo: "GET", caminho: "/sessao" });
  const segunda = requisicao({ metodo: "GET", caminho: "/sessao?ip=192.0.2.99" });
  segunda.headers.set("CF-Connecting-IP", "198.51.100.2");
  segunda.headers.set("X-Forwarded-For", "192.0.2.99");
  const [a, b] = await Promise.all([worker.fetch(primeira, env), worker.fetch(segunda, env)]);
  assert.equal(a.status, 200); assert.equal(b.status, 200);
  assert.deepEqual(await a.json(), { ip: "192.0.2.1", pais: "BR" });
  assert.deepEqual(await b.json(), { ip: "198.51.100.2", pais: "BR" });
  assert.equal(a.headers.get("Cache-Control"), "private, no-store");
  assert.equal(a.headers.get("Vary"), "Origin");
  assert.equal(a.headers.get("Set-Cookie"), null);
  assert.equal((await worker.fetch(requisicao({ caminho: "/sessao" }), env)).status, 405);
  assert.equal((await worker.fetch(requisicao({ metodo: "GET", caminho: "/sessao", origem: "https://outro.example" }), env)).status, 403);
});

test("prioriza IPv6 original; cabeçalho ausente não vira endereço inventado", async () => {
  const env = { ORIGENS_PERMITIDAS: "https://portfolio.example" };
  const ipv6 = requisicao({ metodo: "GET", caminho: "/sessao" });
  ipv6.headers.set("CF-Connecting-IPv6", "2001:db8::1");
  assert.deepEqual(await (await worker.fetch(ipv6, env)).json(), { ip: "2001:db8::1", pais: "BR" });
  const ausente = requisicao({ metodo: "GET", caminho: "/sessao" });
  ausente.headers.delete("CF-Connecting-IP");
  ausente.headers.set("X-Forwarded-For", "192.0.2.99");
  assert.deepEqual(await (await worker.fetch(ausente, env)).json(), { ip: null, pais: "BR" });
});

test("país da sessão vem dos metadados Cloudflare e trata localização desconhecida", async () => {
  const env = { ORIGENS_PERMITIDAS: "https://portfolio.example", get DB() { throw new Error("Não deve consultar D1"); } };
  for (const [country, esperado] of [["BR", "BR"], ["US", "US"], ["XX", null], ["T1", null], [undefined, null], ["Brasil", null]]) {
    const request = requisicao({ metodo: "GET", caminho: "/sessao?pais=BR", cf: { country } });
    request.headers.set("CF-IPCountry", "BR");
    assert.equal((await (await worker.fetch(request, env)).json()).pais, esperado);
  }
});

test("totais por origem sobrevivem à exclusão de todas as sessões e a limpezas repetidas", async () => {
  const { env, sqlite } = ambiente();
  try {
    const antiga = Date.now() - 35 * 24 * 3_600_000;
    const inserir = sqlite.prepare("INSERT INTO sessoes VALUES (?, ?, ?, ?)");
    for (const [chave, pais, cidade] of [
      ["a", "BR", "Florianópolis"], ["b", "BR", "Florianópolis"], ["c", "BR", "Lisboa"],
      ["d", "PT", "Lisboa"], ["e", null, null], ["f", "BR", null], ["g", "BR", "  "],
    ]) inserir.run(chave, antiga, pais, cidade);
    const antes = await (await worker.fetch(requisicao({ metodo: "GET" }), env)).json();
    assert.equal(antes.origens.total, 7);
    assert.deepEqual(antes.origens.paises, [{ pais: "BR", total: 5 }, { pais: null, total: 1 }, { pais: "PT", total: 1 }]);
    const cidades = antes.origens.cidades;
    assert.ok(cidades.some(c => c.pais === "BR" && c.cidade === "Florianópolis" && c.total === 2));
    assert.ok(cidades.some(c => c.pais === "BR" && c.cidade === null && c.total === 2));
    assert.ok(cidades.some(c => c.pais === "BR" && c.cidade === "Lisboa" && c.total === 1));
    assert.ok(cidades.some(c => c.pais === "PT" && c.cidade === "Lisboa" && c.total === 1));
    await worker.scheduled({}, env);
    await worker.scheduled({}, env);
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM sessoes").get().n, 0);
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM horas").get().n, 0);
    const depois = await (await worker.fetch(requisicao({ metodo: "GET" }), env)).json();
    assert.equal(depois.total, 7); assert.equal(depois.ultimas24h, 0); assert.deepEqual(depois.recentes, []);
    assert.deepEqual(depois.origens, antes.origens);
    // Uma visita nova soma ao histórico que já não possui registros individuais.
    const id = crypto.randomUUID();
    await worker.fetch(requisicao({ sessao: id }), env);
    await worker.fetch(requisicao({ sessao: id, cf: { country: "PT", city: "Porto" } }), env);
    const final = await (await worker.fetch(requisicao({ metodo: "GET" }), env)).json();
    assert.equal(final.origens.total, 8);
    assert.equal(final.origens.cidades.find(c => c.cidade === "Florianópolis").total, 3);
    assert.ok(!final.origens.cidades.some(c => c.cidade === "Porto"));
    assert.deepEqual(sqlite.prepare("PRAGMA table_info(origens_visitas)").all().map(c => c.name), ["pais", "cidade", "total"]);
  } finally { sqlite.close(); }
});

test("migração aproveita sessões existentes sem recontar o total nem inventar origens apagadas", async () => {
  const { env, sqlite } = ambiente(1);
  try {
    const inserir = sqlite.prepare("INSERT INTO sessoes VALUES (?, ?, ?, ?)");
    inserir.run("apagada", Date.now(), "DE", "Berlim");
    sqlite.prepare("DELETE FROM sessoes WHERE chave = ?").run("apagada");
    inserir.run("a", Date.now(), "BR", "Florianópolis");
    inserir.run("b", Date.now(), "BR", "Florianópolis");
    inserir.run("c", Date.now(), null, null);
    aplicarMigracao(sqlite, "0002_origens_visitas.sql");
    const dados = await (await worker.fetch(requisicao({ metodo: "GET" }), env)).json();
    assert.equal(dados.total, 4); assert.equal(dados.origens.total, 3);
    assert.deepEqual(dados.origens.cidades, [
      { pais: "BR", cidade: "Florianópolis", total: 2 }, { pais: null, cidade: null, total: 1 },
    ]);
    await worker.fetch(requisicao(), env);
    const atualizados = await (await worker.fetch(requisicao({ metodo: "GET" }), env)).json();
    assert.equal(atualizados.total, 5); assert.equal(atualizados.origens.total, 4);
  } finally { sqlite.close(); }
});

test("resumo limita as listas, mas mantém todas as origens e seus totais no banco", async () => {
  const { env, sqlite } = ambiente();
  try {
    const inserir = sqlite.prepare("INSERT INTO sessoes VALUES (?, ?, ?, ?)");
    for (let i = 0; i < 12; i++) inserir.run(String(i), Date.now(), "BR", `Cidade ${i}`);
    const dados = await (await worker.fetch(requisicao({ metodo: "GET" }), env)).json();
    assert.equal(dados.origens.cidades.length, 10);
    assert.equal(dados.origens.total, 12);
    assert.deepEqual(dados.origens.paises, [{ pais: "BR", total: 12 }]);
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM origens_visitas").get().n, 12);
  } finally { sqlite.close(); }
});
