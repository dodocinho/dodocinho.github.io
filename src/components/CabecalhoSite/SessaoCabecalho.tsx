import { useId, useState } from "react";
import { useLocale } from "../../i18n/useLocale";
import { useSessao } from "../PaineisLaterais/useSessao";
import SeletorIdioma from "../SeletorIdioma/SeletorIdioma";
import "./SessaoCabecalho.css";

export default function SessaoCabecalho() {
  const { messages } = useLocale();
  const t = messages.panels.sessao;
  const sessao = useSessao();
  const [expandida, setExpandida] = useState(false);
  const detalhesId = useId();
  const idiomaId = useId();
  const linhas = [
    [t.ip, sessao.ip.estado === "pronto" ? sessao.ip.ip : t.estadoIp[sessao.ip.estado]],
    [t.navegador, sessao.navegador ?? t.desconhecido],
    [t.sistema, sessao.sistema ?? t.desconhecido],
    [t.janela, sessao.janela],
  ];

  return (
    <section className="header-session" aria-label={t.titulo}>
      <div className="header-session__heading">
        <button className="header-session__toggle" type="button" aria-expanded={expandida}
          aria-controls={detalhesId} onClick={() => setExpandida(aberta => !aberta)}>
          {t.titulo}
          <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="m3 4.5 3 3 3-3" /></svg>
        </button>
        <span className="header-session__status" data-online={sessao.online} role="status">
          {sessao.online ? t.online : t.offline}
        </span>
      </div>
      <div className="header-session__overview">
        <p className="header-session__device">{sessao.navegador ?? t.desconhecido} / {sessao.sistema ?? t.desconhecido}</p>
        <div className="header-session__language">
          <label className="header-session__label" htmlFor={idiomaId}>{t.idioma}</label>
          <SeletorIdioma id={idiomaId} />
        </div>
      </div>
      <div className="header-session__details" id={detalhesId} hidden={!expandida}>
        <dl>
          {linhas.map(([nome, valor]) => <div key={nome}><dt>{nome}</dt><dd>{valor}</dd></div>)}
        </dl>
        <p>{t.rodape}</p>
      </div>
    </section>
  );
}
