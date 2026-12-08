import { useEffect, useState } from "react";
import SiteHeader from "./components/SiteHeader/SiteHeader";
import SiteFooter from "./components/SiteFooter/SiteFooter";
import ProjectTree from "./components/ProjectTree/ProjectTree";
import type { PortfolioEntryId } from "./data/portfolio";
import { useLocale } from "./i18n/useLocale";
import Routes from "./routes";
import "./App.css";

function App() {
  const { locale, messages } = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : "en";
    document.title = messages.pageTitle;
  }, [locale, messages.pageTitle]);

  const [selectedEntry, setSelectedEntry] = useState<PortfolioEntryId>("home");

  return (
    <div className="portfolio-shell">
      <Routes />
      <SiteHeader />
      <div className="portfolio-workspace">
        <ProjectTree selectedEntry={selectedEntry} onSelect={setSelectedEntry} />
        <main className="portfolio-content" aria-label={messages.contentLabel} />
      </div>
      <SiteFooter />
    </div>
  );
}

export default App;
