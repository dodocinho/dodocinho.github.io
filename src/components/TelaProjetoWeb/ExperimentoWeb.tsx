import { useEffect, useState } from "react";
import { conteudosWeb, type ProjetoWeb } from "../../data/projetosDigitais";
import { useLocale } from "../../i18n/useLocale";
import TelaExperimento from "../TelaExperimento/TelaExperimento";
import "./ExperimentoWeb.css";

type Estado = "waiting" | "loading" | "open" | "slow" | "error";
export default function ExperimentoWeb({ projeto }: { projeto: ProjetoWeb }) {
  const { messages } = useLocale();
  const texto = messages.web;
  const conteudo = conteudosWeb[projeto.slug];
  const [ativo, setAtivo] = useState(!conteudo.camera);
  const [revisao, setRevisao] = useState(0);
  const [estado, setEstado] = useState<Estado>(conteudo.camera ? "waiting" : "loading");

  useEffect(() => {
    if (!ativo) return;
    const timer = window.setTimeout(() => setEstado(atual => atual === "loading" ? "slow" : atual), 15000);
    return () => window.clearTimeout(timer);
  }, [ativo, revisao]);

  function iniciar() { setEstado("loading"); setRevisao(valor => valor + 1); setAtivo(true); }
  function encerrar() { setAtivo(false); setEstado("waiting"); }

  return (
    <TelaExperimento title={`${texto.experiment} / ${projeto.id}`} status={texto.status[estado]}
      controls={
        <div className="web-experiment__controls">
          <div>{ativo && <><button type="button" onClick={iniciar}>{texto.restart}</button><button type="button" onClick={encerrar}>{texto.stop}</button></>}</div>
          <a href={conteudo.url} target="_blank" rel="noopener noreferrer">{texto.openTab} <span aria-hidden="true">↗</span></a>
        </div>
      }>
      {ativo ? <iframe key={revisao} className="web-experiment__frame" src={conteudo.url}
        title={`${projeto.title} · ${texto.experiment}`} sandbox="allow-scripts allow-same-origin allow-pointer-lock"
        allow={conteudo.camera ? "camera; fullscreen; autoplay" : "fullscreen; autoplay"}
        allowFullScreen referrerPolicy="no-referrer" onLoad={() => setEstado("open")} onError={() => setEstado("error")} />
        : <div className="web-experiment__gate">
            <span className="web-experiment__mark" aria-hidden="true">{conteudo.camera ? "CAM" : projeto.id}</span>
            <h3>{conteudo.camera ? texto.cameraTitle : projeto.title}</h3>
            <p>{conteudo.camera ? texto.cameraHint : texto.startHint}</p>
            <button type="button" onClick={iniciar}>{texto.start} {projeto.title}</button>
          </div>}
    </TelaExperimento>
  );
}
