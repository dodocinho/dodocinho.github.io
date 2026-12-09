import { projects } from "./portfolio";
import type { Locale } from "../i18n/messages";

export type ProjetoInstalacao = Extract<(typeof projects)[number], { category: "instalacoes" }>;
export type TextoInstalacao = { pt: string; en?: string; es?: string };

type RegistroBase = {
  id: string;
  src: string;
  textoAlternativo: TextoInstalacao;
  legenda?: TextoInstalacao;
  creditos?: TextoInstalacao;
};
export type MidiaInstalacao =
  | (RegistroBase & { tipo: "foto" })
  | (RegistroBase & {
      tipo: "video";
      poster?: string;
      legendas?: { src: string; idioma: string; titulo: string }[];
    });

export type ConteudoInstalacao = {
  ano: string | null;
  espaco: string | null;
  participacao: TextoInstalacao | null;
  creditos: TextoInstalacao | null;
  descricao: TextoInstalacao[];
  midias: MidiaInstalacao[];
};

export const instalacoes = projects.filter((projeto): projeto is ProjetoInstalacao => projeto.category === "instalacoes");

// Adicione fotos e vídeos em midias, com caminhos de public/ ou URLs de arquivos.
// Os textos aceitam pt/en/es; sem tradução, preservamos o original em português.
// Campos vazios são intencionais: aguardam os registros e textos de cada obra.
export const conteudosInstalacoes: Record<ProjetoInstalacao["slug"], ConteudoInstalacao> = {
  colunas: { ano: null, espaco: "Sesc", participacao: null, creditos: null, descricao: [], midias: [] },
  moksha: { ano: null, espaco: "Moksha", participacao: null, creditos: null, descricao: [], midias: [] },
  arterias: { ano: null, espaco: null, participacao: null, creditos: null, descricao: [], midias: [] },
  "corpo-expandido": { ano: null, espaco: null, participacao: null, creditos: null, descricao: [], midias: [] },
};

export function textoInstalacao(texto: TextoInstalacao, locale: Locale) {
  return texto[locale] ?? texto.pt;
}
