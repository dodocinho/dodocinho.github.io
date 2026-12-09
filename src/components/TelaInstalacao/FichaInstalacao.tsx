import { useId } from "react";
import { textoInstalacao, type ConteudoInstalacao } from "../../data/instalacoes";
import { useLocale } from "../../i18n/useLocale";

export default function FichaInstalacao({ conteudo }: { conteudo: ConteudoInstalacao }) {
  const { locale, messages } = useLocale();
  const texto = messages.installation;
  const descricaoId = useId();
  const fichaId = useId();
  const campos = [
    [texto.year, conteudo.ano],
    [texto.venue, conteudo.espaco],
    [texto.role, conteudo.participacao && textoInstalacao(conteudo.participacao, locale)],
    [texto.credits, conteudo.creditos && textoInstalacao(conteudo.creditos, locale)],
  ];
  return (
    <div className="installation-info">
      <section aria-labelledby={descricaoId} className="installation-info__description">
        <h3 id={descricaoId}>{texto.aboutFile}</h3>
        {conteudo.descricao.length ? conteudo.descricao.map((paragrafo, i) => (
          <p key={i} lang={paragrafo[locale] ? locale : "pt-BR"}>{textoInstalacao(paragrafo, locale)}</p>
        )) : <p className="installation-info__pending">{texto.descriptionPending}</p>}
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
