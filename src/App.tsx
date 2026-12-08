import SiteHeader from "./components/SiteHeader/SiteHeader";
import SiteFooter from "./components/SiteFooter/SiteFooter";
import Routes from "./routes";
import "./App.css";

function App() {
  return (
    <div className="portfolio-shell">
      <Routes />
      <SiteHeader />
      <main className="portfolio-content" aria-label="Conteúdo do portfólio" />
      <SiteFooter />
    </div>
  );
}

export default App;
