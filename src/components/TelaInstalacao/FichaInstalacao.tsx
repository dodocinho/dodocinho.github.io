import { useId } from "react";
import { Link } from "react-router";
import type { ConteudoInstalacao } from "../../data/instalacoes";
import { textoProjeto } from "../../data/midias";
import { useLocale } from "../../i18n/useLocale";
import { urlEntrada } from "../../navegacao/rotasPortfolio";

export default function FichaInstalacao({ conteudo }: { conteudo: ConteudoInstalacao }) {
  const { locale, messages } = useLocale();
  const texto = messages.installation;
  const descricaoId = useId();
  const fichaId = useId();
  const campos = [
    [texto.year, conteudo.ano],
    [texto.venue, conteudo.espaco],
    [texto.role, conteudo.participacao && textoProjeto(conteudo.participacao, locale)],
    [texto.credits, conteudo.creditos && textoProjeto(conteudo.creditos, locale)],
  ];
  return (
    <div className={`installation-info${conteudo.fichaNoFinal ? " installation-info--stacked" : ""}`}>
      <section aria-labelledby={descricaoId} className="installation-info__description">
        <h3 id={descricaoId}>{texto.aboutFile}</h3>
        {conteudo.descricao.length ? conteudo.descricao.map((paragrafo, i) => (
          <p key={i} lang={paragrafo[locale] ? locale : "pt-BR"}>
            {textoProjeto(paragrafo, locale)}
            {paragrafo.linkProjeto && <> <Link to={urlEntrada(paragrafo.linkProjeto.slug)}>
              {textoProjeto(paragrafo.linkProjeto.rotulo, locale)}
            </Link>.</>}
          </p>
        )) : <p className="installation-info__pending">{texto.descriptionPending}</p>}
        {conteudo.links?.length ? <ul className="installation-info__links">
          {conteudo.links.map(link => <li key={link.url}>
            <a href={link.url} target="_blank" rel="noopener noreferrer">{textoProjeto(link.rotulo, locale)} <span aria-hidden="true">↗</span></a>
          </li>)}
        </ul> : null}
      </section>
      <section aria-labelledby={fichaId} className="installation-info__metadata">
        <h3 id={fichaId}>{texto.detailsFile}</h3>
        <dl>{campos.map(([rotulo, valor]) => (
          <div key={rotulo}><dt>{rotulo}</dt><dd>{valor || <span aria-label={texto.pending}>—</span>}</dd></div>
        ))}</dl>
      </section>
    </div>
  );
}
