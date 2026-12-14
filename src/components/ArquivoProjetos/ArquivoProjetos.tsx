import { useId } from "react";
import { Link } from "react-router";
import { projectCategories, projects, type PortfolioEntryId } from "../../data/portfolio";
import { useLocale } from "../../i18n/useLocale";
import { urlEntrada } from "../../navegacao/rotasPortfolio";
import "./ArquivoProjetos.css";

type ArquivoProjetosProps = { selectedEntry: PortfolioEntryId; pagina?: boolean };

export default function ArquivoProjetos({ selectedEntry, pagina = false }: ArquivoProjetosProps) {
  const { messages } = useLocale();
  const tituloId = useId();
  return (
    <section className="project-archive" data-page={pagina} aria-labelledby={tituloId}>
      {pagina && <p className="project-archive__path">{messages.tree.projects}{messages.tree.archive}</p>}
      <header className="project-archive__header">
        <h2 id={tituloId} tabIndex={pagina ? -1 : undefined}>{messages.archive.title}</h2>
        <span aria-label={messages.archive.range}>{projects[0].id}—{projects[projects.length - 1].id}</span>
      </header>
      {pagina && <p className="project-archive__description">{messages.archive.description}</p>}
      {projectCategories.map(categoria => (
        <section className="project-archive__group" key={categoria} aria-labelledby={`${tituloId}-${categoria}`}>
          <h3 id={`${tituloId}-${categoria}`}>{messages.tree.categories[categoria].title}</h3>
          <ul className="project-archive__cards">
            {projects.filter(projeto => projeto.category === categoria).map(projeto => (
              <li key={projeto.slug}>
                <Link className="project-card" to={urlEntrada(projeto.slug)} aria-current={selectedEntry === projeto.slug ? "page" : undefined}>
                  <span className="project-card__meta"><span className="project-card__id">{projeto.id}</span>
                    <span>{projeto.category === "web" ? messages.archive.interactive : messages.archive.records}</span></span>
                  <strong>{projeto.title}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
