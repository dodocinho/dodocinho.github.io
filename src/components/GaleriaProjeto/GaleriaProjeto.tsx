import { useState } from "react";
import type { MidiaProjeto } from "../../data/midias";
import { useLocale } from "../../i18n/useLocale";
import TelaExperimento from "../TelaExperimento/TelaExperimento";
import RegistroProjeto from "./RegistroProjeto";
import "./GaleriaProjeto.css";

type Filtro = "todos" | "foto" | "video";
type GaleriaProjetoProps = { projeto: { id: string }; midias: MidiaProjeto[]; descricaoVazia?: string };

export default function GaleriaProjeto({ projeto, midias, descricaoVazia }: GaleriaProjetoProps) {
  const { messages } = useLocale();
  const texto = messages.installation;
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [indice, setIndice] = useState(0);
  const registros = midias.filter(midia => filtro === "todos" || midia.tipo === filtro);
  const atual = registros[indice];
  const numero = (valor: number) => String(valor).padStart(2, "0");
  const vazio = filtro === "foto" ? texto.emptyPhotos : filtro === "video" ? texto.emptyVideos : texto.empty;

  return (
    <TelaExperimento
      title={`${texto.records} / ${projeto.id}`}
      status={atual ? `${numero(indice + 1)} / ${numero(registros.length)} · ${texto.records}` : texto.preparing}
      controls={
        <div className="project-gallery__controls">
          <div className="project-gallery__filters" role="group" aria-label={texto.filter}>
            {(["todos", "foto", "video"] as const).map(tipo => (
              <button type="button" key={tipo} aria-pressed={filtro === tipo}
                onClick={() => { setFiltro(tipo); setIndice(0); }}>
                {texto.filters[tipo]} <span>{numero(midias.filter(midia => tipo === "todos" || midia.tipo === tipo).length)}</span>
              </button>
            ))}
          </div>
          {registros.length > 1 && (
            <div className="project-gallery__arrows">
              <button type="button" aria-label={texto.previousRecord} onClick={() => setIndice((indice + registros.length - 1) % registros.length)}>←</button>
              <button type="button" aria-label={texto.nextRecord} onClick={() => setIndice((indice + 1) % registros.length)}>→</button>
            </div>
          )}
          {registros.length > 1 && (
            <div className="project-gallery__index" role="group" aria-label={texto.chooseRecord}>
              {registros.map((midia, i) => (
                <button type="button" key={midia.id} aria-pressed={i === indice}
                  aria-label={`${texto.viewRecord} ${numero(i + 1)} · ${texto.filters[midia.tipo]}`}
                  onClick={() => setIndice(i)}>
                  <span aria-hidden="true">{midia.tipo === "video" ? "▷" : "▧"}</span> {numero(i + 1)}
                </button>
              ))}
            </div>
          )}
        </div>
      }
    >
      {atual ? <RegistroProjeto key={`${atual.id}:${atual.src}`} midia={atual} /> : (
        <div className="project-gallery__empty">
          <span className="project-gallery__file" aria-hidden="true">{projeto.id}</span>
          <h3>{vazio}</h3>
          <p>{descricaoVazia ?? texto.emptyDescription}</p>
          <div className="project-gallery__formats" aria-hidden="true">
            <span>{texto.filters.foto}</span><span>{texto.filters.video}</span><span>{texto.texts}</span>
          </div>
        </div>
      )}
    </TelaExperimento>
  );
}
