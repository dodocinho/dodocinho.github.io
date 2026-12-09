import { useEffect, useState } from "react";
import CabecalhoSite from "./components/CabecalhoSite/CabecalhoSite";
import RodapeSite from "./components/RodapeSite/RodapeSite";
import ArvoreProjetos from "./components/ArvoreProjetos/ArvoreProjetos";
import VisaoGeral from "./components/VisaoGeral/VisaoGeral";
import type { PortfolioEntryId } from "./data/portfolio";
import { useLocale } from "./i18n/useLocale";
import Routes from "./routes";
import "./App.css";

function App() {
  const { locale, messages } = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : locale;
    document.title = messages.pageTitle;
  }, [locale, messages.pageTitle]);

  const [selectedEntry, setSelectedEntry] = useState<PortfolioEntryId>("home");

  return (
    <div className="portfolio-shell">
      <Routes />
      <CabecalhoSite />
      <div className="portfolio-workspace">
        <ArvoreProjetos selectedEntry={selectedEntry} onSelect={setSelectedEntry} />
        <main className="portfolio-content" aria-label={messages.contentLabel}>
          {selectedEntry === "home" && <VisaoGeral />}
        </main>
      </div>
      <RodapeSite />
    </div>
  );
}

export default App;
