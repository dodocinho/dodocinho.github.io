import type { Locale } from "../i18n/messages";

export type TextoProjeto = { pt: string; en?: string; es?: string };

type RegistroBase = {
  id: string;
  src: string;
  textoAlternativo: TextoProjeto;
  legenda?: TextoProjeto;
  creditos?: TextoProjeto;
};
export type MidiaProjeto =
  | (RegistroBase & { tipo: "foto" })
  | (RegistroBase & {
      tipo: "video";
      poster?: string;
      legendas?: { src: string; idioma: string; titulo: string }[];
    });

export function textoProjeto(texto: TextoProjeto, locale: Locale) {
  return texto[locale] ?? texto.pt;
}
