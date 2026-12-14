import test from "node:test";
import assert from "node:assert/strict";

let instancia = 0;
async function ambiente(t, { preference = null, languages = ["en-US"], storageBlocked = false, fastTimeout = false } = {}) {
  const values = new Map(preference ? [["dodo.portfolio.locale", preference]] : []);
  const events = new EventTarget();
  const storage = {
    getItem: key => { if (storageBlocked) throw new Error("Blocked"); return values.get(key) ?? null; },
    setItem: (key, value) => { if (storageBlocked) throw new Error("Blocked"); values.set(key, value); },
  };
  for (const [name, value] of Object.entries({
    window: Object.assign(events, { localStorage: storage, setTimeout: fastTimeout ? fn => setTimeout(fn, 0) : setTimeout, clearTimeout }),
    navigator: { languages, language: languages[0] ?? "" },
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => original ? Object.defineProperty(globalThis, name, original) : delete globalThis[name]);
  }
  return { ...await import(`./localeStore.ts?test=${++instancia}`), values, events };
}

test("primeira visita do Brasil usa português mesmo com navegador em inglês, sem salvar preferência automática", async t => {
  const store = await ambiente(t);
  await store.initializeLocale(async () => "BR");
  assert.equal(store.getLocale(), "pt");
  assert.equal(store.values.size, 0);
});

test("escolha salva tem prioridade sobre o país e dispensa espera inicial", async t => {
  const store = await ambiente(t, { preference: "es" });
  await store.initializeLocale(() => { throw new Error("Não deve consultar"); });
  assert.equal(store.getLocale(), "es");
});

test("fora do Brasil, usa idioma suportado do navegador", async t => {
  const store = await ambiente(t, { languages: ["fr-FR", "es-AR", "en"] });
  await store.initializeLocale(async () => "AR");
  assert.equal(store.getLocale(), "es");
});

test("falha de localização mantém o site disponível no idioma do navegador", async t => {
  const store = await ambiente(t);
  await store.initializeLocale(async () => { throw new Error("Offline"); });
  assert.equal(store.getLocale(), "en");
});

test("resposta após o limite não troca o idioma depois de abrir o site", async t => {
  const store = await ambiente(t, { fastTimeout: true });
  let finish;
  await store.initializeLocale(() => new Promise(resolve => { finish = resolve; }));
  assert.equal(store.getLocale(), "en");
  finish("BR");
  await Promise.resolve();
  assert.equal(store.getLocale(), "en");
});

test("alteração manual é salva e notifica a interface", async t => {
  const store = await ambiente(t);
  await store.initializeLocale(async () => "BR");
  let changes = 0;
  const unsubscribe = store.subscribe(() => changes++);
  store.setLocale("en");
  assert.equal(store.getLocale(), "en");
  assert.equal(store.values.get("dodo.portfolio.locale"), "en");
  assert.equal(changes, 1);
  unsubscribe();
});

test("escolha manual vence resposta pendente e funciona com armazenamento bloqueado", async t => {
  const store = await ambiente(t, { storageBlocked: true });
  let finish;
  const pending = store.initializeLocale(() => new Promise(resolve => { finish = resolve; }));
  await Promise.resolve();
  store.setLocale("es");
  finish("BR");
  await pending;
  assert.equal(store.getLocale(), "es");
});
