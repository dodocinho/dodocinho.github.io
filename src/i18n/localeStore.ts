import { resolveLocale } from "./locale.ts";
import type { Locale } from "./messages";

const preferenceKey = "dodo.portfolio.locale";
const localeChangeEvent = "portfolio:localechange";

function readPreference(): Locale | null {
  try {
    const stored = window.localStorage.getItem(preferenceKey);
    return stored === "pt" || stored === "en" || stored === "es" ? stored : null;
  } catch {
    return null;
  }
}

let preferredLocale = readPreference();
let country: string | null = null;
let initialization: Promise<void> | null = null;

export function subscribe(onChange: () => void) {
  const onStorageChange = (event: StorageEvent) => {
    if (event.key === preferenceKey || event.key === null) {
      preferredLocale = readPreference();
      onChange();
    }
  };

  window.addEventListener("languagechange", onChange);
  window.addEventListener(localeChangeEvent, onChange);
  window.addEventListener("storage", onStorageChange);
  return () => {
    window.removeEventListener("languagechange", onChange);
    window.removeEventListener(localeChangeEvent, onChange);
    window.removeEventListener("storage", onStorageChange);
  };
}

export function getLocale(): Locale {
  return preferredLocale ?? resolveLocale(navigator.languages.length ? navigator.languages : [navigator.language], country);
}

export function setLocale(locale: Locale) {
  preferredLocale = locale;
  try {
    window.localStorage.setItem(preferenceKey, locale);
  } catch {
    // Se o navegador bloquear o armazenamento, a escolha vale nesta visita.
  }
  window.dispatchEvent(new Event(localeChangeEvent));
}

// Resolve antes de montar a interface, sem trocar os textos após a primeira pintura.
// Uma falha ou conexão lenta não deve impedir a abertura do portfólio.
export function initializeLocale(readCountry: () => Promise<string | null>): Promise<void> {
  initialization ??= (async () => {
    if (preferredLocale) return;
    let timer: number | undefined;
    try {
      country = await Promise.race([
        Promise.resolve().then(readCountry),
        new Promise<null>(resolve => { timer = window.setTimeout(() => resolve(null), 1500); }),
      ]);
    } catch { country = null; }
    finally { window.clearTimeout(timer); }
    preferredLocale = readPreference() ?? preferredLocale;
  })();
  return initialization;
}
