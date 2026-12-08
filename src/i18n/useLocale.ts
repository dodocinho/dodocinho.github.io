import { useSyncExternalStore } from "react";
import { resolveLocale } from "./locale";
import { messages, type Locale } from "./messages";

function subscribe(onChange: () => void) {
  window.addEventListener("languagechange", onChange);
  return () => window.removeEventListener("languagechange", onChange);
}

function getLocale(): Locale {
  return resolveLocale(navigator.languages.length ? navigator.languages : [navigator.language]);
}

export function useLocale() {
  const locale = useSyncExternalStore(subscribe, getLocale, (): Locale => "pt");
  return { locale, messages: messages[locale] };
}
