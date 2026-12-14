import { useSyncExternalStore } from "react";
import { getLocale, setLocale, subscribe } from "./localeStore";
import { messages, type Locale } from "./messages";

export function useLocale() {
  const locale = useSyncExternalStore(subscribe, getLocale, (): Locale => "pt");
  return { locale, setLocale, messages: messages[locale] };
}
