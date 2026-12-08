import GlitchLogo from "../GlitchLogo/GlitchLogo";
import "./SiteHeader.css";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <GlitchLogo />
      <div className="site-header__identity">
        <p className="site-header__name">Dodô Carreira</p>
        <h1 className="site-header__title">Código - visuais - brisas</h1>
      </div>
      <div className="site-header__system">
        <span>Sistema operacional</span>
        <span className="site-header__location">Brasil · UTC−03</span>
      </div>
      <div className="site-header__edition" aria-label="D/OS, volume 002">
        <span>D/OS</span>
        <span className="site-header__volume">Vol. 002</span>
      </div>
    </header>
  );
}
