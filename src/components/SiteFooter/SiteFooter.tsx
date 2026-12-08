import { useLocale } from "../../i18n/useLocale";
import "./SiteFooter.css";

export default function SiteFooter() {
  const { messages } = useLocale();
  return (
    <footer className="site-footer">
      <p className="site-footer__terminal">
        <span className="site-footer__prompt">dod0@portfolio:~$</span>
        <span className="site-footer__cursor" aria-hidden="true">▌</span>
      </p>
      <p className="site-footer__signature">
        {messages.footer}
      </p>
    </footer>
  );
}
