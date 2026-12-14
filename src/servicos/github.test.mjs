import test from "node:test";
import assert from "node:assert/strict";

let instancia = 0;
const chave = "dodo.portfolio.github.v2";
const repo = name => ({ name, private: false, owner: { login: "dodocinho" } });
const commit = (mensagem, data) => ({ sha: "a".repeat(40), commit: { message: mensagem, committer: { date: data } } });

async function ambiente(t, responder, anterior = null) {
  const cache = new Map(anterior ? [[chave, JSON.stringify(anterior)]] : []);
  const chamadas = [];
  for (const [nome, value] of Object.entries({
    window: { setTimeout, clearTimeout },
    localStorage: { getItem: k => cache.get(k) ?? null, setItem: (k, v) => cache.set(k, v) },
  })) {
    const anterior = Object.getOwnPropertyDescriptor(globalThis, nome);
    Object.defineProperty(globalThis, nome, { configurable: true, value });
    t.after(() => anterior ? Object.defineProperty(globalThis, nome, anterior) : delete globalThis[nome]);
  }
  t.mock.method(globalThis, "fetch", async url => {
    chamadas.push(url);
    const dados = responder(url);
    return dados instanceof Response ? dados : Response.json(dados);
  });
  const api = await import(`./github.ts?teste=${++instancia}`);
  return { ...api, chamadas, cache };
}

test("inclui projetos fora do portfólio, ordena commits e compartilha cache e consulta", async t => {
  const api = await ambiente(t, url => url.includes("/users/") ? [repo("outro-projeto"), repo("colunasinterativas")]
    : url.includes("outro-projeto") ? [commit("Mais recente", "2026-12-14T12:00:00Z")]
    : [commit("Anterior", "2026-12-13T12:00:00Z")]);
  const primeira = api.consultarGithub();
  assert.equal(api.consultarGithub(), primeira);
  const resultado = await primeira;
  assert.equal(resultado.estado, "pronto");
  assert.deepEqual(resultado.commits.map(c => c.repositorio), ["outro-projeto", "colunasinterativas"]);
  await api.consultarGithub();
  assert.equal(api.chamadas.length, 3);
  assert.match(api.chamadas[0], /sort=pushed&direction=desc&per_page=8/);
  assert.equal(JSON.parse(api.cache.get(chave)).commits.length, 2);
});

test("falha de um projeto preserva dados anteriores e indica resultado parcial", async t => {
  const antigo = { repositorio: "antigo", sha: "b".repeat(40), mensagem: "Preservado", data: "2026-12-12T12:00:00Z" };
  const api = await ambiente(t, url => url.includes("/users/") ? [repo("novo"), repo("antigo")]
    : url.includes("/novo/") ? [commit("Atual", "2026-12-14T12:00:00Z")]
    : new Response(null, { status: 403 }),
  { commits: [antigo], atualizadoEm: 1000, tentarApos: 0, estado: "pronto" });
  const resultado = await api.consultarGithub();
  assert.equal(resultado.estado, "parcial");
  assert.deepEqual(resultado.commits[1], antigo);
});

test("falha na descoberta usa cache antigo sem rejeitar a consulta", async t => {
  const api = await ambiente(t, () => { throw new Error("Offline"); },
    { commits: [{ repositorio: "projeto", sha: "c".repeat(40), mensagem: "Cache", data: "2026-12-13T12:00:00Z" }], atualizadoEm: 1000, tentarApos: 0, estado: "pronto" });
  const resultado = await api.consultarGithub();
  assert.equal(resultado.estado, "desatualizado");
  assert.equal(resultado.atualizadoEm, 1000);
  await api.consultarGithub();
  assert.equal(api.chamadas.length, 1);
});

test("lista sem projetos e repositório vazio são resultados válidos", async t => {
  const api = await ambiente(t, () => []);
  assert.equal((await api.consultarGithub()).estado, "pronto");
  const vazio = await ambiente(t, url => url.includes("/users/") ? [repo("vazio")] : new Response(null, { status: 409 }));
  assert.equal((await vazio.consultarGithub()).estado, "pronto");
});

test("rejeita repositórios privados, de outra pessoa ou com nome inválido", async t => {
  for (const valor of [{ ...repo("privado"), private: true }, { ...repo("alheio"), owner: { login: "outra-pessoa" } }, repo("../escape")]) {
    const api = await ambiente(t, () => [valor]);
    assert.equal((await api.consultarGithub()).estado, "indisponivel");
    assert.equal(api.chamadas.length, 1);
  }
});
