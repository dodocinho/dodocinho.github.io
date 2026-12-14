import { enderecoVisitas } from "./enderecoVisitas";

export type ResumoVisitas = {
  total: number;
  ultimas24h: number;
  horas: { inicio: string; total: number }[];
  recentes: { pais: string | null; cidade: string | null; hora: string }[];
  origens: {
    total: number;
    paises: { pais: string | null; total: number }[];
    cidades: { pais: string | null; cidade: string | null; total: number }[];
  };
  geradoEm: string;
};
export type ResultadoVisitas =
  | { estado: "pronto"; resumo: ResumoVisitas }
  | { estado: "semConfiguracao" | "indisponivel" };
const chaveSessao = "dodo.portfolio.visita.v1";
let sessaoEmMemoria: { id: string; expira: number } | null = null;
let consulta: Promise<ResultadoVisitas> | null = null;

export function validarResumo(valor: unknown): valor is ResumoVisitas {
  if (!valor || typeof valor !== "object") return false;
  const r = valor as ResumoVisitas;
  const numero = (n: unknown) => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
  const data = (d: unknown) => typeof d === "string" && Number.isFinite(Date.parse(d));
  const pais = (p: unknown) => p === null || (typeof p === "string" && /^[A-Z]{2}$/.test(p));
  const cidade = (c: unknown) => c === null || (typeof c === "string" && c.length <= 80);
  const origens = r.origens;
  return numero(r.total) && numero(r.ultimas24h) && r.ultimas24h <= r.total && data(r.geradoEm)
    && Array.isArray(r.horas) && r.horas.length === 24 && r.horas.every(h => h && data(h.inicio) && numero(h.total))
    && r.horas.reduce((soma, h) => soma + h.total, 0) === r.ultimas24h
    && Array.isArray(r.recentes) && r.recentes.length <= 4 && r.recentes.every(v => v && data(v.hora)
      && pais(v.pais) && cidade(v.cidade))
    && !!origens && numero(origens.total) && origens.total <= r.total
    && Array.isArray(origens.paises) && origens.paises.length <= 10
    && origens.paises.every(p => p && pais(p.pais) && numero(p.total) && p.total > 0)
    && origens.paises.reduce((soma, p) => soma + p.total, 0) <= origens.total
    && Array.isArray(origens.cidades) && origens.cidades.length <= 10
    && origens.cidades.every(c => c && pais(c.pais) && cidade(c.cidade) && (c.cidade === null || c.cidade.trim().length > 0) && numero(c.total) && c.total > 0)
    && origens.cidades.reduce((soma, c) => soma + c.total, 0) <= origens.total
    && (origens.total === 0 || (origens.paises.length > 0 && origens.cidades.length > 0));
}

function obterSessao(): string | null {
  try {
    if (!sessaoEmMemoria) {
      const salva = JSON.parse(sessionStorage.getItem(chaveSessao) ?? "null");
      if (salva && typeof salva.id === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(salva.id)
        && Number.isFinite(salva.expira) && salva.expira <= Date.now() + 30 * 60_000) sessaoEmMemoria = salva;
    }
  } catch { /* Sem armazenamento, a sessão dura enquanto a página estiver aberta. */ }
  if (!sessaoEmMemoria || sessaoEmMemoria.expira <= Date.now()) {
    if (!crypto.randomUUID) return null;
    sessaoEmMemoria = { id: crypto.randomUUID(), expira: Date.now() + 30 * 60_000 };
    try { sessionStorage.setItem(chaveSessao, JSON.stringify(sessaoEmMemoria)); } catch { /* Cache em memória. */ }
  }
  return sessaoEmMemoria.id;
}


async function buscarVisitas(): Promise<ResultadoVisitas> {
  const url = enderecoVisitas();
  if (!url) return { estado: "semConfiguracao" };
  const privacidade = navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  const registrar = !privacidade && (!import.meta.env.DEV || import.meta.env.VITE_REGISTRAR_VISITAS_EM_DEV === "true");
  const sessao = registrar ? obterSessao() : null;
  const controller = new AbortController();
  const limite = window.setTimeout(() => controller.abort(), 10_000);
  try {
    const resposta = await fetch(url, {
      method: sessao ? "POST" : "GET", credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store",
      ...(sessao ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessao }) } : {}),
      signal: controller.signal,
    });
    if (!resposta.ok) throw new Error("Serviço indisponível");
    const resumo: unknown = await resposta.json();
    if (!validarResumo(resumo)) throw new Error("Resposta inválida");
    return { estado: "pronto", resumo };
  } catch { return { estado: "indisponivel" }; }
  finally { window.clearTimeout(limite); }
}

// Uma consulta por carregamento: trocar rota/idioma e o StrictMode não duplicam visitas.
export function consultarVisitas() {
  consulta ??= buscarVisitas();
  return consulta;
}
