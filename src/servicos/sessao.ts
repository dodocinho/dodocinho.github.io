import { enderecoVisitas } from "./enderecoVisitas";

export type IpSessao = (
  | { estado: "pronto"; ip: string }
  | { estado: "carregando" | "semConfiguracao" | "indisponivel" }
) & { pais?: string | null };

// Apenas memória da página: nenhum IP vai para localStorage/sessionStorage.
let consulta: Promise<IpSessao> | null = null;

function validarIp(valor: unknown): valor is string {
  if (typeof valor !== "string" || valor.length > 45 || !/^[a-f0-9.:]+$/i.test(valor)) return false;
  if (valor.includes(":")) {
    try { return !!new URL(`http://[${valor}]/`).hostname; }
    catch { return false; }
  }
  const partes = valor.split(".");
  return partes.length === 4 && partes.every(p => /^\d{1,3}$/.test(p) && Number(p) <= 255);
}

async function buscarIpSessao(): Promise<IpSessao> {
  const visitas = enderecoVisitas();
  if (!visitas) return { estado: "semConfiguracao" };
  const url = new URL("/sessao", visitas);
  const controller = new AbortController();
  const limite = window.setTimeout(() => controller.abort(), 10_000);
  try {
    const resposta = await fetch(url, {
      method: "GET", credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer", signal: controller.signal,
    });
    if (!resposta.ok) throw new Error("Sessão indisponível");
    const dados: unknown = await resposta.json();
    if (!dados || typeof dados !== "object") throw new Error("Sessão inválida");
    const pais = "pais" in dados && typeof dados.pais === "string" && /^[A-Z]{2}$/.test(dados.pais) && dados.pais !== "XX" ? dados.pais : null;
    if (!("ip" in dados) || !validarIp(dados.ip)) return { estado: "indisponivel", pais };
    return { estado: "pronto", ip: dados.ip, pais };
  } catch { return { estado: "indisponivel" }; }
  finally { window.clearTimeout(limite); }
}

export function consultarIpSessao() {
  consulta ??= buscarIpSessao();
  return consulta;
}
