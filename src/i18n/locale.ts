import type { Locale } from "./messages";

// Respeita a ordem de preferência do navegador; português é o padrão.
export function resolveLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const base = language.trim().toLowerCase().split(/[-_]/)[0];
    if (base === "pt" || base === "en" || base === "es") return base;
  }
  return "pt";
}
