import { useId, useRef, type ReactNode } from "react";
import { useLocale } from "../../i18n/useLocale";
import { useTelaCheia } from "./useTelaCheia";
import "./TelaExperimento.css";

type TelaExperimentoProps = {
  title: string;
  children: ReactNode;
  controls: ReactNode;
  status: string;
};

export default function TelaExperimento({ title, children, controls, status }: TelaExperimentoProps) {
  const { messages } = useLocale();
  const titleId = useId();
  const screenRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { expanded, toggleFullscreen } = useTelaCheia(screenRef, toggleRef);

  return (
    <section
      className="experiment-screen"
      ref={screenRef}
      data-expanded={expanded}
      aria-labelledby={titleId}
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded || undefined}
    >
      <header className="experiment-screen__header">
        <h3 id={titleId}>{title}</h3>
        <button ref={toggleRef} type="button" onClick={toggleFullscreen} aria-pressed={expanded}>
          <span aria-hidden="true">⛶</span>{" "}
          {expanded ? messages.screen.exitFullscreen : messages.screen.fullscreen}
        </button>
      </header>
      <div className="experiment-screen__body">{children}</div>
      {controls}
      <div className="experiment-screen__status" role="status">{status}</div>
    </section>
  );
}
