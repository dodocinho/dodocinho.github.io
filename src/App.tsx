import { useEffect, useState } from "react";
import CabecalhoSite from "./components/CabecalhoSite/CabecalhoSite";
import RodapeSite from "./components/RodapeSite/RodapeSite";
import ArvoreProjetos from "./components/ArvoreProjetos/ArvoreProjetos";
import VisaoGeral from "./components/VisaoGeral/VisaoGeral";
import TelaInstalacao from "./components/TelaInstalacao/TelaInstalacao";
import TelaSoftware from "./components/TelaSoftware/TelaSoftware";
import TelaProjetoWeb from "./components/TelaProjetoWeb/TelaProjetoWeb";
import TelaPerfil from "./components/TelaPerfil/TelaPerfil";
import { projetosWeb } from "./data/projetosDigitais";
import { instalacoes } from "./data/instalacoes";
import type { PortfolioEntryId } from "./data/portfolio";
import { useLocale } from "./i18n/useLocale";
import Routes from "./routes";
import PainelVisitas from "./components/PaineisLaterais/PainelVisitas";
import PaineisLaterais from "./components/PaineisLaterais/PaineisLaterais";
import "./App.css";

function App() {
  const { locale, messages } = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : locale;
    document.title = messages.pageTitle;
  }, [locale, messages.pageTitle]);

  const [selectedEntry, setSelectedEntry] = useState<PortfolioEntryId>("home");

  const projetoWeb = projetosWeb.find(projeto => projeto.slug === selectedEntry);
  const instalacao = instalacoes.find(projeto => projeto.slug === selectedEntry);

  return (
    <div className="portfolio-shell">
      <Routes />
      <CabecalhoSite />
      <div className="portfolio-workspace">
        <div className="portfolio-left">
          <ArvoreProjetos selectedEntry={selectedEntry} onSelect={setSelectedEntry} />
          <PainelVisitas />
        </div>
        <main className="portfolio-content" aria-label={messages.contentLabel}>
          {selectedEntry === "home" && <VisaoGeral />}
          {selectedEntry === "brisas" && <TelaSoftware />}
          {projetoWeb && <TelaProjetoWeb key={projetoWeb.slug} projeto={projetoWeb} />}
          {(selectedEntry === "about" || selectedEntry === "contact") && <TelaPerfil key={selectedEntry} pagina={selectedEntry} />}
          {instalacao && <TelaInstalacao key={instalacao.slug} projeto={instalacao} onSelect={setSelectedEntry} />}
        </main>
        <PaineisLaterais />
      </div>
      <RodapeSite />
    </div>
  );
}

export default App;
