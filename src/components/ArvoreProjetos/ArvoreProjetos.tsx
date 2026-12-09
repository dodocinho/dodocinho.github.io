import { useId, useState, type ReactNode } from "react";
import { projectCategories, projects, type PortfolioEntryId } from "../../data/portfolio";
import { useLocale } from "../../i18n/useLocale";
import Proverbio from "../Proverbio/Proverbio";
import "./ArvoreProjetos.css";

type ArvoreProjetosProps = {
  selectedEntry: PortfolioEntryId;
  onSelect: (entry: PortfolioEntryId) => void;
};

type RamoArvoreProps = {
  label: string;
  title?: string;
  children: ReactNode;
};

function RamoArvore({ label, title, children }: RamoArvoreProps) {
  const [expanded, setExpanded] = useState(true);
  const childrenId = useId();

  return (
    <li>
      <button
        className="project-tree__row project-tree__branch"
        type="button"
        title={title}
        aria-expanded={expanded}
        aria-controls={childrenId}
        onClick={() => setExpanded((current) => !current)}
      >
        <span className="project-tree__chevron" aria-hidden="true">{expanded ? "▾" : "▸"}</span>
        <span>{label}</span>
      </button>
      <ul className="project-tree__children" id={childrenId} hidden={!expanded}>
        {children}
      </ul>
    </li>
  );
}

export default function ArvoreProjetos({ selectedEntry, onSelect }: ArvoreProjetosProps) {
  const { messages } = useLocale();
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const directoryId = useId();
  const headingId = useId();

  function renderEntry(entry: PortfolioEntryId, label: string, id?: string, title?: string) {
    return (
      <li key={entry}>
        <button
          className="project-tree__row"
          type="button"
          aria-current={selectedEntry === entry ? true : undefined}
          aria-label={id ? `${id} ${label} — ${title}` : undefined}
          title={title}
          onClick={() => { onSelect(entry); setMobileExpanded(false); }}
        >
          {id && <span className="project-tree__id">{id}</span>}
          <span className="project-tree__filename">{label}</span>
        </button>
      </li>
    );
  }

  return (
    <aside className="project-directory" aria-labelledby={headingId} data-expanded={mobileExpanded}>
      <div className="project-directory__header">
        <h2 id={headingId} aria-label={messages.tree.label}>
          <svg className="project-directory__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11H3V6Z" />
            <path d="M3 10h18" />
          </svg>
        </h2>
        <button
          className="project-directory__toggle"
          type="button"
          aria-expanded={mobileExpanded}
          aria-controls={directoryId}
          onClick={() => setMobileExpanded((current) => !current)}
        >
          {mobileExpanded ? messages.tree.close : messages.tree.open}
        </button>
      </div>
      <div className="project-directory__content" id={directoryId}>
        <p className="project-directory__path">~/dod0/portfolio/</p>
        <nav aria-label={messages.tree.label}>
          <ul className="project-tree">
            {renderEntry("home", messages.tree.overview)}
            <RamoArvore label={messages.tree.projects}>
              {projectCategories.map((category) => (
                <RamoArvore
                  key={category}
                  label={messages.tree.categories[category].directory}
                  title={messages.tree.categories[category].title}
                >
                  {projects
                    .filter((project) => project.category === category)
                    .map((project) => renderEntry(project.slug, project.filename, project.id, project.title))}
                </RamoArvore>
              ))}
            </RamoArvore>
            {renderEntry("about", messages.tree.about)}
            {renderEntry("contact", messages.tree.contact)}
          </ul>
        </nav>
        <div className="project-directory__footer">
          <Proverbio />
        </div>
      </div>
    </aside>
  );
}
