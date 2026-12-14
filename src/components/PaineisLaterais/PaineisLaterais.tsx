import { useLocale } from "../../i18n/useLocale";
import PainelSessao from "./PainelSessao";
import PainelGithub from "./PainelGithub";
import SinalVisual from "./SinalVisual";

export default function PaineisLaterais() {
  const { messages } = useLocale();
  return <aside className="paineis-laterais" aria-label={messages.panels.label}>
    <PainelSessao />
    <PainelGithub />
    <SinalVisual />
  </aside>;
}
