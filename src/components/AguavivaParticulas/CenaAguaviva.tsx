import { useLayoutEffect, useMemo, type RefObject } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "three";
import Aguaviva from "./Aguaviva";
import CameraCena, { type PickFood } from "./CameraCena";
import ParticulasAgua from "./ParticulasAgua";
import { resizeWater, type AguavivaMotion } from "./simulacaoAguaviva";
import { CAMERA_DISTANCE } from "./modeloAguaviva";

const cameraOptions = { position: [0, 0, CAMERA_DISTANCE] as [number, number, number], near: 0.1, far: 20 };
const glOptions = { antialias: false, alpha: true, powerPreference: "low-power" as const };
const pixelRatio: [number, number] = [1, 1.5];

type CenaAguavivaProps = {
  particulas: number;
  onEat: (total: number) => void;
  running: boolean;
  motion: RefObject<AguavivaMotion>;
  invalidateRef: RefObject<() => void>;
  pickFoodRef: RefObject<PickFood>;
  rotationLabel: RefObject<HTMLSpanElement | null>;
};

function ConteudoCena({ particulas, onEat, running, motion, invalidateRef, pickFoodRef, rotationLabel }: CenaAguavivaProps) {
  const { camera, gl, size, invalidate } = useThree();
  const palette = useMemo(() => {
    const style = getComputedStyle(gl.domElement);
    return { cyan: style.getPropertyValue("--color-cyan").trim(), pink: style.getPropertyValue("--color-pink").trim() };
  }, [gl]);

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || !size.width || !size.height) return;
    // Reserva espaço para as curvas de retorno sem cortar a cúpula.
    const radius = Math.min(size.width * 0.25, size.height * 0.16);
    camera.fov = (2 * Math.atan(size.height / (2 * radius * CAMERA_DISTANCE)) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    resizeWater(motion.current, size.width / (2 * radius), size.height / (2 * radius));
    invalidate();
  }, [camera, size, motion, invalidate]);

  useLayoutEffect(() => {
    invalidateRef.current = invalidate;
    invalidate();
    return () => { invalidateRef.current = () => {}; };
  }, [invalidate, invalidateRef]);

  return (
    <>
      <CameraCena motion={motion} pickFoodRef={pickFoodRef} rotationLabel={rotationLabel} />
      <Aguaviva particulas={particulas} onEat={onEat} running={running} motion={motion} {...palette} />
      <ParticulasAgua motion={motion} {...palette} />
    </>
  );
}

export default function CenaAguaviva(props: CenaAguavivaProps) {
  return (
    <Canvas
      className="particle-jellyfish__canvas"
      frameloop="demand"
      dpr={pixelRatio}
      flat
      camera={cameraOptions}
      gl={glOptions}
      aria-hidden="true"
    >
      <ConteudoCena {...props} />
    </Canvas>
  );
}
