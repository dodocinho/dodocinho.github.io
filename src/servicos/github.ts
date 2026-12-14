export type Commit = { repositorio: string; sha: string; mensagem: string; data: string };
type Estado = "pronto" | "parcial" | "desatualizado" | "indisponivel";
export type AtividadeGithub = { commits: Commit[]; atualizadoEm: number | null; estado: Estado; tentarApos: number };
const chaveCache = "dodo.portfolio.github.v2";
const limiteRepositorios = 8;
const validade = 15 * 60_000;
let memoria: AtividadeGithub | null = null;
let pendente: Promise<AtividadeGithub> | null = null;

export function validarCommit(valor: unknown): valor is Commit {
  if (!valor || typeof valor !== "object") return false;
  const c = valor as Partial<Commit>;
  return typeof c.repositorio === "string" && /^[a-z0-9_.-]{1,100}$/i.test(c.repositorio)
    && c.repositorio !== "." && c.repositorio !== ".."
    && typeof c.sha === "string" && /^[a-f0-9]{40,64}$/.test(c.sha)
    && typeof c.mensagem === "string" && c.mensagem.length <= 500
    && typeof c.data === "string" && Number.isFinite(Date.parse(c.data));
}

function lerCache(): AtividadeGithub | null {
  if (memoria) return memoria;
  try {
    const c = JSON.parse(localStorage.getItem(chaveCache) ?? "null") as AtividadeGithub | null;
    if (c && Array.isArray(c.commits) && c.commits.length <= limiteRepositorios * 4 && c.commits.every(validarCommit)
      && (c.atualizadoEm === null || Number.isFinite(c.atualizadoEm)) && Number.isFinite(c.tentarApos)
      && c.tentarApos <= Date.now() + 60 * 60_000
      && ["pronto", "parcial", "desatualizado", "indisponivel"].includes(c.estado)) memoria = c;
  } catch { /* O cache é opcional, inclusive em navegação privada. */ }
  return memoria;
}

async function consultarApi(caminho: string) {
  const controller = new AbortController();
  const limite = window.setTimeout(() => controller.abort(), 10_000);
  try {
    const resposta = await fetch(`https://api.github.com${caminho}`, {
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2026-03-10" },
      signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer",
    });
    // A API de commits responde 409 quando o repositório ainda está vazio.
    if (resposta.status === 409 && caminho.includes("/commits?")) return [];
    if (!resposta.ok) throw new Error(`GitHub: ${resposta.status}`);
    return await resposta.json() as unknown;
  } finally { window.clearTimeout(limite); }
}

async function buscarRepositorios() {
  // Todos os projetos públicos são elegíveis. Consultamos os oito com push
  // mais recente para limitar chamadas à API pública, que não exige token.
  const dados = await consultarApi(`/users/dodocinho/repos?type=owner&sort=pushed&direction=desc&per_page=${limiteRepositorios}`);
  if (!Array.isArray(dados) || dados.length > limiteRepositorios || !dados.every(repo =>
    repo && repo.private === false && repo.owner?.login?.toLowerCase() === "dodocinho"
    && typeof repo.name === "string" && /^[a-z0-9_.-]{1,100}$/i.test(repo.name)
    && repo.name !== "." && repo.name !== "..")) throw new Error("Repositórios inválidos");
  return [...new Set<string>(dados.map(repo => repo.name))];
}

async function buscarRepositorio(repositorio: string) {
    const dados = await consultarApi(`/repos/dodocinho/${encodeURIComponent(repositorio)}/commits?per_page=4`);
    if (!Array.isArray(dados) || dados.length > 4) throw new Error("Resposta inesperada do GitHub");
    const commits: Commit[] = dados.map(item => ({
      repositorio, sha: item?.sha,
      mensagem: typeof item?.commit?.message === "string" ? item.commit.message.split("\n")[0].slice(0, 500) : null,
      data: item?.commit?.committer?.date,
    }));
    if (!commits.every(validarCommit)) throw new Error("Commit inválido");
    return commits;
}

export function consultarGithub(): Promise<AtividadeGithub> {
  if (pendente) return pendente;
  const anterior = lerCache();
  if (anterior && anterior.tentarApos > Date.now()) return Promise.resolve(anterior);
  pendente = (async () => {
    const repositoriosGithub = await buscarRepositorios();
    const resultados = await Promise.allSettled(repositoriosGithub.map(buscarRepositorio));
    const falhas = resultados.filter(r => r.status === "rejected").length;
    const commits = resultados.flatMap((r, i) => r.status === "fulfilled" ? r.value
      : (anterior?.commits.filter(c => c.repositorio === repositoriosGithub[i]) ?? []))
      .sort((a, b) => Date.parse(b.data) - Date.parse(a.data));
    const estado: Estado = falhas && falhas === resultados.length ? (commits.length ? "desatualizado" : "indisponivel")
      : falhas ? "parcial" : "pronto";
    memoria = {
      commits, estado, atualizadoEm: falhas && falhas === resultados.length ? (anterior?.atualizadoEm ?? null) : Date.now(),
      tentarApos: Date.now() + (falhas ? 5 * 60_000 : validade),
    };
    return memoria;
  })().catch((): AtividadeGithub => ({
    commits: anterior?.commits ?? [], atualizadoEm: anterior?.atualizadoEm ?? null,
    estado: anterior?.commits.length ? "desatualizado" : "indisponivel", tentarApos: Date.now() + 5 * 60_000,
  })).then(resultado => {
    memoria = resultado;
    try { localStorage.setItem(chaveCache, JSON.stringify(memoria)); } catch { /* Mantém cache em memória. */ }
    return memoria;
  }).finally(() => { pendente = null; });
  return pendente;
}
