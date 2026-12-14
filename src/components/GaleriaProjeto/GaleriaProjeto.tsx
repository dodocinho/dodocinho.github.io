import { useState } from "react";
import type { MidiaProjeto } from "../../data/midias";
import { useLocale } from "../../i18n/useLocale";
import TelaExperimento from "../TelaExperimento/TelaExperimento";
import RegistroProjeto from "./RegistroProjeto";
import "./GaleriaProjeto.css";

type GaleriaProjetoProps = { projeto: { id: string }; midias: MidiaProjeto[]; descricaoVazia?: string };

export default function GaleriaProjeto({ projeto, midias, descricaoVazia }: GaleriaProjetoProps) {
  const { messages } = useLocale();
  const texto = messages.installation;
  const [indice, setIndice] = useState(0);
  const atual = midias[indice];
  const numero = (valor: number) => String(valor).padStart(2, "0");
  const navegar = (direcao: number) => setIndice(atual => (atual + direcao + midias.length) % midias.length);

  return (
    <TelaExperimento
      title={`${texto.records} / ${projeto.id}`}
      status={atual ? `${numero(indice + 1)} / ${numero(midias.length)} · ${texto.records}` : texto.preparing}
      controls={null}
    >
      {atual ? <RegistroProjeto midia={atual} navegacao={midias.length > 1 && (
        <div className="project-gallery__navigation" role="group" aria-label={texto.chooseRecord}
          onKeyDown={evento => {
            if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
              evento.preventDefault();
              navegar(evento.key === "ArrowLeft" ? -1 : 1);
            }
          }}>
          <button type="button" className="project-gallery__arrow project-gallery__arrow--previous"
            aria-label={texto.previousRecord} aria-keyshortcuts="ArrowLeft" onClick={() => navegar(-1)}>
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m14 5-7 7 7 7" /></svg></span>
          </button>
          <button type="button" className="project-gallery__arrow project-gallery__arrow--next"
            aria-label={texto.nextRecord} aria-keyshortcuts="ArrowRight" onClick={() => navegar(1)}>
            <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m10 5 7 7-7 7" /></svg></span>
          </button>
        </div>
      )} /> : (
        <div className="project-gallery__empty">
          <span className="project-gallery__file" aria-hidden="true">{projeto.id}</span>
          <h3>{texto.empty}</h3>
          <p>{descricaoVazia ?? texto.emptyDescription}</p>
        </div>
      )}
    </TelaExperimento>
  );
}
