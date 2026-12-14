import { useLocale } from "../../i18n/useLocale";
import LogoGlitch from "../LogoGlitch/LogoGlitch";
import SessaoCabecalho from "./SessaoCabecalho";
import "./CabecalhoSite.css";

export default function CabecalhoSite() {
  const { messages } = useLocale();
  return (
    <header className="site-header">
      <LogoGlitch />
      <div className="site-header__identity">
        <p className="site-header__name">Dodô Carreira <span className="site-header__signature">D/OS</span></p>
        <h1 className="site-header__title">{messages.header.tagline}</h1>
      </div>
      <SessaoCabecalho />
    </header>
  );
}
