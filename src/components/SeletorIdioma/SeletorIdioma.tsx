import { useLocale } from "../../i18n/useLocale";
import "./SeletorIdioma.css";

export default function SeletorIdioma() {
  const { locale, setLocale, messages } = useLocale();

  return (
    <label className="locale-switcher">
      <span className="locale-switcher__display" aria-hidden="true">
        {locale === "pt" ? (
          <span className="locale-switcher__flag">🇧🇷</span>
        ) : (
          <svg
            className="locale-switcher__globe"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="12" cy="12" r="10" />
            <ellipse cx="12" cy="12" rx="4" ry="10" />
            <path d="M2 12h20" />
          </svg>
        )}
        <span>{locale.toUpperCase()}</span>
      </span>
      <select
        className="locale-switcher__input"
        aria-label={messages.languageLabel}
        title={messages.languageLabel}
        value={locale}
        onChange={(event) => {
          const value = event.currentTarget.value;
          if (value === "pt" || value === "en" || value === "es") setLocale(value);
        }}
      >
        <option value="pt" lang="pt-BR">Português (Brasil)</option>
        <option value="en" lang="en">English</option>
        <option value="es" lang="es">Español</option>
      </select>
    </label>
  );
}
