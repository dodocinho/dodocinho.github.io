import type { Locale } from "./messages";

// No Brasil, português tem prioridade sobre a configuração do navegador.
export function resolveLocale(languages: readonly string[], country?: string | null): Locale {
  if (country === "BR") return "pt";
  for (const language of languages) {
    const base = language.trim().toLowerCase().split(/[-_]/)[0];
    if (base === "pt" || base === "en" || base === "es") return base;
  }
  return "pt";
}
