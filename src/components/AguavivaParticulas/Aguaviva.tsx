import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import { advanceAguaviva } from "./simulacaoAguaviva";
import { ESCALA_AGUAVIVA, crescimentoAguaviva, distribuirParticulas } from "./modeloAguaviva";
import CupulaAguaviva from "./CupulaAguaviva";
import TentaculosAguaviva from "./TentaculosAguaviva";
import type { AguavivaMaterialProps } from "./useMaterialAguaviva";

type AguavivaProps = AguavivaMaterialProps & {
  running: boolean;
  particulas: number;
  onEat: (total: number) => void;
};

export default function Aguaviva({ running, onEat, particulas, ...materialProps }: AguavivaProps) {
  const distribuicao = distribuirParticulas(particulas);
  const heading = useRef<Group>(null);
  const lastFrame = useRef<number | null>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    lastFrame.current = null;
    invalidate();
    if (!running) return;
    const timer = window.setInterval(() => invalidate(), 1000 / 30);
    return () => window.clearInterval(timer);
  }, [running, invalidate]);

  useFrame(({ clock }) => {
    const state = materialProps.motion.current;
    const now = clock.elapsedTime;
    const delta = lastFrame.current === null ? 0 : Math.min(now - lastFrame.current, 0.08);
    lastFrame.current = now;
    if (running && advanceAguaviva(state, delta) > 0) onEat(crescimentoAguaviva(state.comidasConsumidas).particulas);
    if (heading.current) {
      heading.current.scale.setScalar(state.escala);
      heading.current.rotation.z = state.heading;
      heading.current.position.set(state.position.x, state.position.y, 0);
    }
  }, -1);

  return (
    <group ref={heading} scale={ESCALA_AGUAVIVA}>
      <CupulaAguaviva quantidade={distribuicao.cupula} {...materialProps} />
      <TentaculosAguaviva quantidade={distribuicao.tentaculos} {...materialProps} />
    </group>
  );
}
