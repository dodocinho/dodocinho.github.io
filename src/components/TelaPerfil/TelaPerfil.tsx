import { contatos, githubDodo } from "../../data/perfil";
import { useLocale } from "../../i18n/useLocale";
import CabecalhoPagina from "../CabecalhoPagina/CabecalhoPagina";
import "./TelaPerfil.css";

export default function TelaPerfil({ pagina }: { pagina: "about" | "contact" }) {
  const { messages } = useLocale();
  const texto = messages.profile[pagina];
  return (
    <article className="profile-page" aria-label={texto.label}>
      <CabecalhoPagina caminho={texto.path} titulo={<>{texto.titleStart}<br /><em>{texto.titleAccent}</em></>}
        descricao={texto.subtitle} />
      <section className="profile-page__text" aria-label={texto.label}>
        <h3>{texto.heading}</h3>
        <p>{texto.paragraph1}</p><p>{texto.paragraph2}</p>
        {pagina === "about"
          ? <a className="project-link" href={githubDodo} target="_blank" rel="noopener noreferrer">{messages.profile.github} <span aria-hidden="true">↗</span></a>
          : <nav className="profile-page__contacts" aria-label={messages.profile.contactLabel}>
              {contatos.map(contato => (
                <a key={contato.nome} href={contato.url} target={contato.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel={contato.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}>
                  <span className="profile-page__contact-name">{contato.nome}</span>
                  <span className="profile-page__contact-value">{contato.texto}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </nav>}
      </section>
    </article>
  );
}
