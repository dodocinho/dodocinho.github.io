import { useEffect, useId, useState } from "react";
import { useLocale } from "../../i18n/useLocale";
import { consultarVisitas, type ResultadoVisitas } from "../../servicos/visitas";
import PainelLateral from "./PainelLateral";

export default function PainelVisitas() {
  const { messages, locale } = useLocale();
  const t = messages.panels.visitas;
  const historicoId = useId();
  const [resultado, setResultado] = useState<ResultadoVisitas | null>(null);
  useEffect(() => {
    let ativo = true;
    void consultarVisitas().then(r => { if (ativo) setResultado(r); });
    return () => { ativo = false; };
  }, []);
  const resumo = resultado?.estado === "pronto" ? resultado.resumo : null;
  const mensagem = !resultado ? t.carregando : resultado.estado !== "pronto" ? t[resultado.estado] : null;
  const numeros = new Intl.NumberFormat(locale);
  const hora = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  const data = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  const paises = new Intl.DisplayNames([locale], { type: "region" });
  const nomePais = (pais: string | null) => pais ? (paises.of(pais) ?? pais) : t.paisDesconhecido;
  const maximo = resumo ? Math.max(1, ...resumo.horas.map(h => h.total)) : 1;
  return (
    <PainelLateral titulo={t.titulo} indicador="↗" classe="painel-visitas" rodape={t.rodape}>
      {!resumo && <p className="painel-lateral__nota" role="status">{mensagem}</p>}
      {resumo && <>
        <p className="painel-visitas__total"><strong>{numeros.format(resumo.total)}</strong><span>{t.total}</span></p>
        <div className="painel-visitas__grafico" role="img" aria-label={`${t.ultimas24h}: ${numeros.format(resumo.ultimas24h)}`}>
          {resumo.horas.map(h => <span key={h.inicio} title={`${data.format(new Date(h.inicio))}: ${h.total}`} data-vazio={h.total === 0} style={{ height: `${Math.max(2, h.total / maximo * 100)}%` }} />)}
        </div>
        <p className="painel-visitas__periodo"><span>{t.ultimas24h}</span><span>{numeros.format(resumo.ultimas24h)}</span></p>
        <h3 className="painel-visitas__subtitulo">{t.recentes}</h3>
        {!resumo.recentes.length && <p className="painel-lateral__nota">{t.vazio}</p>}
        <ul className="painel-visitas__recentes">
          {resumo.recentes.map((visita, i) => <li key={`${visita.hora}-${i}`}>
            <span>{[visita.cidade, visita.pais ? (paises.of(visita.pais) ?? visita.pais) : null].filter(Boolean).join(", ") || t.semLocalizacao}</span>
            <time dateTime={visita.hora} title={data.format(new Date(visita.hora))}>{hora.format(new Date(visita.hora))}</time>
          </li>)}
        </ul>
        <section className="painel-visitas__historico" aria-labelledby={historicoId}>
          <h3 id={historicoId} className="painel-visitas__subtitulo">{t.historico}</h3>
          <p className="painel-visitas__resumo-historico"><strong>{numeros.format(resumo.origens.total)}</strong> {resumo.origens.total === 1 ? t.totalHistoricoUma : t.totalHistorico}</p>
          {resumo.origens.total === 0 ? <p className="painel-lateral__nota">{t.historicoVazio}</p> : <>
            <p className="painel-lateral__nota">{t.limiteHistorico}</p>
            <h4 className="painel-visitas__grupo">{t.porPais}</h4>
            <ul className="painel-visitas__origens" aria-label={t.porPais}>
              {resumo.origens.paises.map(origem => <li key={origem.pais ?? "desconhecido"}>
                <span>{nomePais(origem.pais)}</span>
                <strong>{numeros.format(origem.total)}<span className="painel-visitas__sr-only"> {origem.total === 1 ? t.sessao : t.sessoes}</span></strong>
              </li>)}
            </ul>
            <h4 className="painel-visitas__grupo">{t.porCidade}</h4>
            <ul className="painel-visitas__origens" aria-label={t.porCidade}>
              {resumo.origens.cidades.map(origem => <li key={JSON.stringify([origem.pais, origem.cidade])}>
                <span>{origem.cidade ?? t.cidadeDesconhecida}<small>{nomePais(origem.pais)}</small></span>
                <strong>{numeros.format(origem.total)}<span className="painel-visitas__sr-only"> {origem.total === 1 ? t.sessao : t.sessoes}</span></strong>
              </li>)}
            </ul>
          </>}
          {resumo.origens.total < resumo.total && <p className="painel-lateral__nota">{t.historicoParcial}</p>}
        </section>
        <p className="painel-lateral__nota">{t.aproximado}</p>
        <p className="painel-lateral__nota">{t.consulta}: <time dateTime={resumo.geradoEm}>{data.format(new Date(resumo.geradoEm))}</time></p>
      </>}
    </PainelLateral>
  );
}
