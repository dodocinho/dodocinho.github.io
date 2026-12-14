import { useId, type ReactNode } from "react";
import "./PaineisLaterais.css";

type Props = { titulo: string; indicador?: ReactNode; rodape?: ReactNode; children: ReactNode; classe?: string };

export default function PainelLateral({ titulo, indicador, rodape, children, classe = "" }: Props) {
  const id = useId();
  return (
    <section className={`painel-lateral ${classe}`} aria-labelledby={id}>
      <header className="painel-lateral__cabecalho">
        <h2 id={id}>{titulo}</h2>
        {indicador && <span className="painel-lateral__indicador">{indicador}</span>}
      </header>
      <div className="painel-lateral__conteudo">{children}</div>
      {rodape && <footer className="painel-lateral__rodape">{rodape}</footer>}
    </section>
  );
}
