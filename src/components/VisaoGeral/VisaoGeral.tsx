import { useLocale } from "../../i18n/useLocale";
import AguavivaParticulas from "../AguavivaParticulas/AguavivaParticulas";
import "./VisaoGeral.css";

export default function VisaoGeral() {
  const { messages } = useLocale();

  return (
    <div className="overview">
      <div className="overview__intro">
        <p className="overview__eyebrow">{messages.overview.eyebrow}</p>
        <h2 className="overview__title" tabIndex={-1}>
          {messages.overview.titleStart}<br />
          {messages.overview.titleMiddle} <em>{messages.overview.titleAccent}</em>
        </h2>
        <p className="overview__description">{messages.overview.description}</p>
      </div>
      <AguavivaParticulas />
    </div>
  );
}
