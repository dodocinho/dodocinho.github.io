import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { useLocale } from "../../i18n/useLocale";
import TelaExperimento from "../TelaExperimento/TelaExperimento";
import ControlesAguaviva from "./ControlesAguaviva";
import LimiteCena from "./LimiteCena";
import { PARTICLE_COUNT, type QuantidadeComida } from "./modeloAguaviva";
import { useInteracaoAguaviva } from "./useInteracaoAguaviva";
import "./AguavivaParticulas.css";

const CenaAguaviva = lazy(() => import("./CenaAguaviva"));

export default function AguavivaParticulas() {
  const { locale, messages } = useLocale();
  const [quantidade, setQuantidade] = useState<QuantidadeComida>(1);
  const [particulas, setParticulas] = useState(PARTICLE_COUNT);
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [feedback, setFeedback] = useState<"idle" | "food" | "eaten">("idle");
  const onFeed = useCallback(() => setFeedback("food"), []);
  const onEat = useCallback((total: number) => { setFeedback("eaten"); setParticulas(total); }, []);
  const { stageRef, rotationRef, motion, invalidateRef, pickFoodRef, interactionProps, active } = useInteracaoAguaviva(onFeed, quantidade);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    function onChange() {
      if (preference.matches) { setPlaying(false); setFeedback("idle"); }
    }
    preference.addEventListener("change", onChange);
    return () => preference.removeEventListener("change", onChange);
  }, []);

  const status = feedback === "food" && !playing
    ? messages.jellyfish.foodPaused
    : feedback === "idle"
      ? playing ? messages.jellyfish.explore : messages.jellyfish.pausedHint
      : messages.jellyfish.feedback[feedback];

  return (
    <TelaExperimento
      title={messages.jellyfish.title}
      status={status}
      controls={
        <ControlesAguaviva
          quantidade={quantidade}
          onQuantidadeChange={setQuantidade}
          playing={playing}
          onTogglePlaying={() => { setPlaying((current) => !current); setFeedback("idle"); }}
        />
      }
    >
      <div className="particle-jellyfish" ref={stageRef}>
        <LimiteCena fallback={<p className="particle-jellyfish__fallback" role="status">{messages.jellyfish.unavailable}</p>}>
          <Suspense fallback={<p className="particle-jellyfish__fallback" role="status">{messages.jellyfish.loading}</p>}>
            <CenaAguaviva
              particulas={particulas}
              onEat={onEat}
              running={playing && active}
              motion={motion}
              invalidateRef={invalidateRef}
              pickFoodRef={pickFoodRef}
              rotationLabel={rotationRef}
            />
          </Suspense>
        </LimiteCena>
        <button
          className="particle-jellyfish__interaction"
          {...interactionProps}
          type="button"
          aria-label={messages.jellyfish.interactionLabel}
        />
        <div className="particle-jellyfish__top" aria-hidden="true">
          <span>OBJ / MEDUSA_01</span>
          <span>{playing ? messages.jellyfish.active : messages.jellyfish.paused}</span>
        </div>
        <div className="particle-jellyfish__axis" aria-hidden="true">Y<br />┊<br />┊<br />┊<br />+<br />┊<br />┊<br />┊</div>
        <div className="particle-jellyfish__bottom" aria-hidden="true">
          <span>
            X <span className="particle-jellyfish__rotation" ref={rotationRef}>0.000</span><br />
            {particulas.toLocaleString(locale === "pt" ? "pt-BR" : locale)} {messages.jellyfish.particles}
          </span>
          <span className="particle-jellyfish__gesture">
            <span className="particle-jellyfish__desktop">{messages.jellyfish.drag}<br />{messages.jellyfish.click} ↗</span>
            <span className="particle-jellyfish__touch">{messages.jellyfish.touchDrag}<br />{messages.jellyfish.touchTap} ↗</span>
          </span>
        </div>
      </div>
    </TelaExperimento>
  );
}
