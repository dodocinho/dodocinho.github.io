import { useLocale } from "../../i18n/useLocale";
import "./SeletorIdioma.css";

export default function SeletorIdioma({ id }: { id: string }) {
  const { locale, setLocale, messages } = useLocale();

  return (
    <div className="locale-switcher">
      <select
        id={id}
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
      <svg className="locale-switcher__arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path d="m3 4.5 3 3 3-3" />
      </svg>
    </div>
  );
}
