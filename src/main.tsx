import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.tsx";
import "./index.css";
import { initializeLocale } from "./i18n/localeStore";
import { consultarIpSessao } from "./servicos/sessao";

void initializeLocale(async () => (await consultarIpSessao()).pais ?? null).then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
});
