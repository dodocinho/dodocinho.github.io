import { githubSoftware, midiasSoftware, software } from "../../data/projetosDigitais";
import { useLocale } from "../../i18n/useLocale";
import CabecalhoPagina from "../CabecalhoPagina/CabecalhoPagina";
import GaleriaProjeto from "../GaleriaProjeto/GaleriaProjeto";

export default function TelaSoftware() {
  const { messages } = useLocale();
  return (
    <article aria-label={software.title}>
      <CabecalhoPagina caminho={`${messages.tree.categories.software.directory}${software.filename}/`}
        titulo={software.title} numero={software.id} descricao={messages.software.subtitle} />
      <GaleriaProjeto projeto={software} midias={midiasSoftware} descricaoVazia={messages.software.emptyDescription} />
      <section className="project-copy" aria-label={messages.installation.aboutFile}>
        <h3>{messages.installation.aboutFile}</h3>
        <p>{messages.software.description}</p>
        <a className="project-link" href={githubSoftware} target="_blank" rel="noopener noreferrer">{messages.digital.github} <span aria-hidden="true">↗</span></a>
      </section>
    </article>
  );
}
