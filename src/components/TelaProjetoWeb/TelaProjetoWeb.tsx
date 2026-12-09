import { conteudosWeb, type ProjetoWeb } from "../../data/projetosDigitais";
import { useLocale } from "../../i18n/useLocale";
import CabecalhoPagina from "../CabecalhoPagina/CabecalhoPagina";
import ExperimentoWeb from "./ExperimentoWeb";

export default function TelaProjetoWeb({ projeto }: { projeto: ProjetoWeb }) {
  const { messages } = useLocale();
  const conteudo = conteudosWeb[projeto.slug];
  const texto = messages.web.projects[projeto.slug];
  return (
    <article aria-label={projeto.title}>
      <CabecalhoPagina caminho={`${messages.tree.categories.web.directory}${projeto.filename}/`}
        titulo={projeto.title} numero={projeto.id} descricao={texto.subtitle} />
      <ExperimentoWeb key={projeto.slug} projeto={projeto} />
      <section className="project-copy" aria-label={messages.installation.aboutFile}>
        <h3>{messages.installation.aboutFile}</h3>
        <p>{texto.description}</p>
        <a className="project-link" href={conteudo.github} target="_blank" rel="noopener noreferrer">{messages.digital.github} <span aria-hidden="true">↗</span></a>
      </section>
    </article>
  );
}
