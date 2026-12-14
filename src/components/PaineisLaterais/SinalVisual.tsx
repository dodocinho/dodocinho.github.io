import type { CSSProperties } from "react";
import { useLocale } from "../../i18n/useLocale";
import PainelLateral from "./PainelLateral";

const alturas = Array.from({ length: 33 }, (_, i) => 15 + Math.abs(Math.sin(i * 0.61) * Math.cos(i * 0.23)) * 85);

export default function SinalVisual() {
  const { messages } = useLocale();
  const t = messages.panels.sinal;
  return (
    <PainelLateral titulo={t.titulo} indicador="~" classe="painel-sinal" rodape={t.detalhe}>
      <div className="painel-sinal__onda" aria-hidden="true">
        {alturas.map((altura, i) => <i key={i} style={{ height: `${altura}%`, "--atraso": `${-i * 0.13}s` } as CSSProperties} />)}
      </div>
      <p className="painel-lateral__nota">{t.descricao}</p>
    </PainelLateral>
  );
}
