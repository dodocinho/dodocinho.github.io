import { useEffect, useRef, useState } from "react";
import { useLocale } from "../../i18n/useLocale";
import "./GlitchLogo.css";

type Tone = "pink" | "blue";
type Glitch = { id: number; nextTone: Tone; strength: "subtle" | "strong" };

const opposite = (tone: Tone): Tone => tone === "pink" ? "blue" : "pink";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

export default function GlitchLogo() {
  const { messages } = useLocale();
  const [tone, setTone] = useState<Tone>("pink");
  const [glitch, setGlitch] = useState<Glitch | null>(null);
  const [visible, setVisible] = useState(() => !document.hidden);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia(reducedMotionQuery).matches,
  );
  const transitionId = useRef(0);

  useEffect(() => {
    const preference = window.matchMedia(reducedMotionQuery);
    const onVisibilityChange = () => {
      setVisible(!document.hidden);
      setGlitch(null);
    };
    const onMotionChange = () => {
      setReducedMotion(preference.matches);
      setGlitch(null);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    preference.addEventListener("change", onMotionChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      preference.removeEventListener("change", onMotionChange);
    };
  }, []);

  useEffect(() => {
    if (!visible || reducedMotion || glitch) return;
    const timer = window.setTimeout(() => {
      setGlitch({
        id: ++transitionId.current,
        nextTone: opposite(tone),
        strength: "subtle",
      });
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [visible, reducedMotion, glitch, tone]);

  useEffect(() => {
    if (!glitch) return;
    const duration = glitch.strength === "strong" ? 840 : 480;
    const colorTimer = window.setTimeout(() => setTone(glitch.nextTone), duration * 0.45);
    const finishTimer = window.setTimeout(() => setGlitch(null), duration);
    return () => {
      window.clearTimeout(colorTimer);
      window.clearTimeout(finishTimer);
    };
  }, [glitch]);

  function changeColor() {
    const nextTone = opposite(glitch?.nextTone ?? tone);
    if (reducedMotion) {
      setTone(nextTone);
      return;
    }
    setGlitch({ id: ++transitionId.current, nextTone, strength: "strong" });
  }

  return (
    <button
      className="glitch-logo"
      type="button"
      data-tone={tone}
      data-strength={glitch?.strength}
      onClick={changeColor}
      aria-label={messages.logo.label}
      title={messages.logo.hint}
    >
      {/* A chave reinicia só os recortes; o botão mantém o foco. */}
      <span className="glitch-logo__art" key={glitch?.id ?? "idle"} aria-hidden="true">
        <span className="glitch-logo__ink" />
        <span className="glitch-logo__echo glitch-logo__echo--pink" />
        <span className="glitch-logo__echo glitch-logo__echo--blue" />
      </span>
    </button>
  );
}
