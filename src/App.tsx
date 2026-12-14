import { useEffect, useRef } from "react";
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
import ArquivoProjetos from "./components/ArquivoProjetos/ArquivoProjetos";
import { useNavegacaoPortfolio } from "./navegacao/useNavegacaoPortfolio";
import { useLocale } from "./i18n/useLocale";
import RotasExperimentosLegados from "./routes";
import PainelVisitas from "./components/PaineisLaterais/PainelVisitas";
import PaineisLaterais from "./components/PaineisLaterais/PaineisLaterais";
import "./App.css";

function App() {
  const { locale, messages } = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : locale;
    document.title = messages.pageTitle;
  }, [locale, messages.pageTitle]);

  const selectedEntry = useNavegacaoPortfolio();
  const conteudoRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const main = conteudoRef.current;
    if (!main) return;
    main.querySelector<HTMLHeadingElement>("h2")?.focus({ preventScroll: true });
    const posicao = main.getBoundingClientRect();
    if (posicao.top < 80 || posicao.top > window.innerHeight - 80) main.scrollIntoView({ block: "start" });
  }, [selectedEntry]);

  const projetoWeb = projetosWeb.find(projeto => projeto.slug === selectedEntry);
  const instalacao = instalacoes.find(projeto => projeto.slug === selectedEntry);

  return (
    <div className="portfolio-shell">
      <RotasExperimentosLegados />
      <CabecalhoSite />
      <div className="portfolio-workspace">
        <div className="portfolio-left">
          <ArvoreProjetos selectedEntry={selectedEntry} />
          <PainelVisitas />
          <div className="portfolio-identidade" aria-hidden="true">
            <span>{messages.header.location}</span>
            <div className="portfolio-identidade__codigo" />
            <span>DOD0 / {messages.panels.identidade}</span>
          </div>
        </div>
        <main ref={conteudoRef} className="portfolio-content" aria-label={messages.contentLabel}>
          {selectedEntry === "home" && <VisaoGeral />}
          {selectedEntry === "brisas" && <TelaSoftware />}
          {projetoWeb && <TelaProjetoWeb key={projetoWeb.slug} projeto={projetoWeb} />}
          {(selectedEntry === "about" || selectedEntry === "contact") && <TelaPerfil key={selectedEntry} pagina={selectedEntry} />}
          {instalacao && <TelaInstalacao key={instalacao.slug} projeto={instalacao} />}
          {selectedEntry !== "about" && selectedEntry !== "contact" && <ArquivoProjetos selectedEntry={selectedEntry} pagina={selectedEntry === "projects"} />}
        </main>
        <PaineisLaterais />
      </div>
      <RodapeSite />
    </div>
  );
}

export default App;
