import { useEffect, useId, useRef } from "react";
import { conteudosInstalacoes, instalacoes, type ProjetoInstalacao } from "../../data/instalacoes";
import { useLocale } from "../../i18n/useLocale";
import GaleriaProjeto from "../GaleriaProjeto/GaleriaProjeto";
import FichaInstalacao from "./FichaInstalacao";
import "./TelaInstalacao.css";

type TelaInstalacaoProps = {
  projeto: ProjetoInstalacao;
  onSelect: (slug: ProjetoInstalacao["slug"]) => void;
};

export default function TelaInstalacao({ projeto, onSelect }: TelaInstalacaoProps) {
  const { messages } = useLocale();
  const texto = messages.installation;
  const tituloId = useId();
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const conteudo = conteudosInstalacoes[projeto.slug];
  const indice = instalacoes.findIndex(item => item.slug === projeto.slug);
  const anterior = instalacoes[(indice + instalacoes.length - 1) % instalacoes.length];
  const proxima = instalacoes[(indice + 1) % instalacoes.length];

  useEffect(() => {
    tituloRef.current?.focus({ preventScroll: true });
    if (matchMedia("(max-width: 760px)").matches) tituloRef.current?.scrollIntoView({ block: "start" });
  }, [projeto.slug]);

  return (
    <article className="installation" aria-labelledby={tituloId}>
      <header className="installation__intro">
        <p className="installation__path">{messages.tree.categories.instalacoes.directory}{projeto.filename}/</p>
        <h2 id={tituloId} ref={tituloRef} tabIndex={-1}>
          <span className="installation__number">{projeto.id}</span>{projeto.title}
        </h2>
        <p className="installation__subtitle">{texto.kind}{conteudo.espaco && <> <span aria-hidden="true">·</span> {conteudo.espaco}</>}</p>
      </header>
      <GaleriaProjeto key={projeto.slug} projeto={projeto} midias={conteudo.midias} />
      <FichaInstalacao conteudo={conteudo} />
      <nav className="installation__navigation" aria-label={texto.navigation}>
        <button type="button" onClick={() => onSelect(anterior.slug)}>
          <span>← {texto.previous}</span><strong>{anterior.id} / {anterior.title}</strong>
        </button>
        <button type="button" onClick={() => onSelect(proxima.slug)}>
          <span>{texto.next} →</span><strong>{proxima.id} / {proxima.title}</strong>
        </button>
      </nav>
    </article>
  );
}
