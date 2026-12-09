import { useSyncExternalStore } from "react";
import { resolveLocale } from "./locale";
import { messages, type Locale } from "./messages";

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

function subscribe(onChange: () => void) {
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

function getLocale(): Locale {
  return preferredLocale ?? resolveLocale(navigator.languages.length ? navigator.languages : [navigator.language]);
}

function setLocale(locale: Locale) {
  preferredLocale = locale;
  try {
    window.localStorage.setItem(preferenceKey, locale);
  } catch {
    // Se o navegador bloquear o armazenamento, a escolha vale nesta visita.
  }
  window.dispatchEvent(new Event(localeChangeEvent));
}

export function useLocale() {
  const locale = useSyncExternalStore(subscribe, getLocale, (): Locale => "pt");
  return { locale, setLocale, messages: messages[locale] };
}
