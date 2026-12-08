import "./SiteFooter.css";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="site-footer__terminal">
        <span className="site-footer__prompt">dod0@portfolio:~$</span>
        <span className="site-footer__cursor" aria-hidden="true">▌</span>
      </p>
      <p className="site-footer__signature">
        Feito com carinho e robôs [devidamente] monitorados
      </p>
    </footer>
  );
}
