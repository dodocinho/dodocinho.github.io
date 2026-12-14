import { useEffect, useState } from "react";
import { useLocale } from "../../i18n/useLocale";
import { consultarGithub, type AtividadeGithub } from "../../servicos/github";
import PainelLateral from "./PainelLateral";

export default function PainelGithub() {
  const { locale, messages } = useLocale();
  const t = messages.panels.github;
  const [atividade, setAtividade] = useState<AtividadeGithub | null>(null);
  useEffect(() => {
    let ativo = true;
    void consultarGithub().then(dados => { if (ativo) setAtividade(dados); });
    return () => { ativo = false; };
  }, []);
  const data = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", year: "numeric" });
  const consulta = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <PainelLateral titulo={t.titulo} indicador="GitHub" classe="painel-github" rodape={<>
      {atividade?.atualizadoEm && <span>{t.atualizado}: <time dateTime={new Date(atividade.atualizadoEm).toISOString()}>{consulta.format(atividade.atualizadoEm)}</time></span>}
      <span>{t.cache}</span>
    </>}>
      <a className="painel-github__perfil" href="https://github.com/dodocinho" target="_blank" rel="noopener noreferrer" aria-label={t.perfil}>@dodocinho <span aria-hidden="true">↗</span></a>
      <p className="painel-lateral__nota">{t.escopo}</p>
      <div role="status">
        {!atividade && <p className="painel-lateral__nota">{t.carregando}</p>}
        {atividade && atividade.estado !== "pronto" && <p className="painel-lateral__nota painel-lateral__aviso">{t[atividade.estado]}</p>}
        {atividade?.estado === "pronto" && !atividade.commits.length && <p className="painel-lateral__nota">{t.vazio}</p>}
      </div>
      {!!atividade?.commits.length && <ol className="painel-github__commits">
        {atividade.commits.slice(0, 4).map(commit => <li key={`${commit.repositorio}/${commit.sha}`}>
          <a href={`https://github.com/dodocinho/${commit.repositorio}/commit/${commit.sha}`} target="_blank" rel="noopener noreferrer">
            <span className="painel-github__repositorio">{commit.repositorio}</span>
            <span className="painel-github__mensagem">{commit.mensagem}</span>
            <span className="painel-github__detalhes"><code>{commit.sha.slice(0, 7)}</code><time dateTime={commit.data}>{data.format(new Date(commit.data))}</time></span>
          </a>
        </li>)}
      </ol>}
    </PainelLateral>
  );
}
