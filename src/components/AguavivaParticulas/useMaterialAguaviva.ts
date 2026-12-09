import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, ShaderMaterial, Vector2, Vector3 } from "three";
import { ATAQUE_IMPULSO, FIM_IMPULSO, BELL_WAVE_LAG, CROWN_TRAVEL, type AguavivaMotion } from "./simulacaoAguaviva";
import { SPINE_SAMPLES } from "./colunaAguaviva";
import { CAMERA_DISTANCE, ESCALA_AGUAVIVA } from "./modeloAguaviva";

export type AguavivaMaterialProps = {
  motion: RefObject<AguavivaMotion>;
  cyan: string;
  pink: string;
};

export function useMaterialAguaviva({ motion, cyan, pink }: AguavivaMaterialProps) {
  const material = useRef<ShaderMaterial>(null);
  const { gl, size, camera, invalidate } = useThree();
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPhase: { value: 0 },
    uAtaqueImpulso: { value: ATAQUE_IMPULSO },
    uFimImpulso: { value: FIM_IMPULSO },
    uWave: { value: 1 },
    uPulse: { value: 0 },
    uActivity: { value: 0 },
    uBellLag: { value: BELL_WAVE_LAG },
    uCrownTravel: { value: CROWN_TRAVEL },
    uVelocidade: { value: 0 },
    uTamanhoPonto: { value: 1 },
    uTurn: { value: 0 },
    uSine: { value: 1 },
    uSpine: { value: Array.from({ length: SPINE_SAMPLES }, () => new Vector3()) },
    uDpr: { value: 1 },
    uCameraDistance: { value: CAMERA_DISTANCE },
    uSize: { value: new Vector2(1, 1) },
    uPointer: { value: new Vector2(-10000, -10000) },
    uCyan: { value: new Color(cyan) },
    uPink: { value: new Color(pink) },
  }), [cyan, pink]);

  useLayoutEffect(() => {
    const live = material.current?.uniforms;
    if (!live) return;
    live.uSize.value.set(size.width, size.height);
    live.uDpr.value = gl.getPixelRatio();
    live.uWave.value = 1;
    live.uSine.value = 1;
    invalidate();
  }, [gl, size, uniforms, invalidate]);

  useFrame(() => {
    // Atualizamos as referências do material, não as cópias da configuração inicial.
    const live = material.current?.uniforms;
    if (!live) return;
    // Reenvie também os valores estáveis: atualizações de props do R3F podem
    // reaplicar os uniforms iniciais ao clicar, trocar idioma ou pausar.
    live.uSize.value.set(size.width, size.height);
    live.uDpr.value = gl.getPixelRatio();
    live.uWave.value = 1;
    live.uSine.value = 1;
    live.uCameraDistance.value = camera.position.length();
    live.uTime.value = motion.current.time;
    live.uPhase.value = motion.current.phase;
    live.uPulse.value = motion.current.pulse;
    live.uActivity.value = motion.current.activity;
    live.uVelocidade.value = motion.current.speed;
    live.uTamanhoPonto.value = 1 + (motion.current.escala / ESCALA_AGUAVIVA - 1) * 0.3;
    live.uTurn.value = motion.current.turn;
    const state = motion.current;
    const cos = Math.cos(state.heading);
    const sin = Math.sin(state.heading);
    // O rastro vive no mundo; o shader recebe seus pontos no referencial da cabeça.
    for (let index = 0; index < SPINE_SAMPLES; index++) {
      const dx = (state.spine[index].x - state.position.x) / state.escala;
      const dy = (state.spine[index].y - state.position.y) / state.escala;
      live.uSpine.value[index].set(cos * dx + sin * dy, -sin * dx + cos * dy, 0);
    }
    live.uPointer.value.set(motion.current.pointer?.x ?? -10000, motion.current.pointer?.y ?? -10000);
  });

  return { material, uniforms };
}
