import { useLocale } from "../../i18n/useLocale";
import SeletorIdioma from "../SeletorIdioma/SeletorIdioma";
import LogoGlitch from "../LogoGlitch/LogoGlitch";
import "./CabecalhoSite.css";

export default function CabecalhoSite() {
  const { messages } = useLocale();
  return (
    <header className="site-header">
      <LogoGlitch />
      <div className="site-header__identity">
        <p className="site-header__name">Dodô Carreira</p>
        <h1 className="site-header__title">{messages.header.tagline}</h1>
      </div>
      <div className="site-header__system">
        <span>{messages.header.system}</span>
        <span className="site-header__location">{messages.header.location}</span>
      </div>
      <div className="site-header__edition" aria-label={messages.header.edition}>
        <span>D/OS</span>
        <span className="site-header__volume">Vol. 002</span>
      </div>
      <SeletorIdioma />
    </header>
  );
}
