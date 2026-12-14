import { useLocale } from "../../i18n/useLocale";
import { useSessao } from "./useSessao";
import PainelLateral from "./PainelLateral";

export default function PainelSessao() {
  const { messages } = useLocale();
  const t = messages.panels.sessao;
  const sessao = useSessao();
  const linhas = [
    [t.ip, sessao.ip.estado === "pronto" ? sessao.ip.ip : t.estadoIp[sessao.ip.estado]],
    [t.navegador, sessao.navegador ?? t.desconhecido],
    [t.sistema, sessao.sistema ?? t.desconhecido],
    [t.janela, sessao.janela],
    [t.idioma, sessao.idioma],
  ];
  return (
    <PainelLateral titulo={t.titulo} indicador={t.conexao} rodape={t.rodape} classe="painel-sessao">
      <div className="painel-sessao__identidade">
        <span>{t.visitante}</span>
        <span className="painel-sessao__status" data-online={sessao.online}>{sessao.online ? t.online : t.offline}</span>
      </div>
      <dl className="painel-sessao__dados">
        {linhas.map(([nome, valor]) => <div key={nome}><dt>{nome}</dt><dd>{valor}</dd></div>)}
      </dl>
    </PainelLateral>
  );
}
