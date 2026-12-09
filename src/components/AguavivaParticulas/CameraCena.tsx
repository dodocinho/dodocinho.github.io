import { useLayoutEffect, useMemo, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, Plane, Raycaster, Vector2, Vector3 } from "three";
import { adicionarComidas, type AguavivaMotion } from "./simulacaoAguaviva";
import { CAMERA_DISTANCE, type QuantidadeComida } from "./modeloAguaviva";

export type PickFood = (x: number, y: number, quantidade: QuantidadeComida) => boolean;
type CameraCenaProps = {
  motion: RefObject<AguavivaMotion>;
  pickFoodRef: RefObject<PickFood>;
  rotationLabel: RefObject<HTMLSpanElement | null>;
};

export default function CameraCena({ motion, pickFoodRef, rotationLabel }: CameraCenaProps) {
  const { camera, size } = useThree();
  const picker = useMemo(() => ({
    raycaster: new Raycaster(), pointer: new Vector2(), hit: new Vector3(),
    water: new Plane(new Vector3(0, 0, 1), 0),
  }), []);

  useLayoutEffect(() => {
    pickFoodRef.current = (x, y, quantidade) => {
      picker.pointer.set(x, y);
      picker.raycaster.setFromCamera(picker.pointer, camera);
      // De perfil, a interseção com um plano tende ao infinito. Nesse caso,
      // use o ponto mais próximo no plano, sem criar comida a quilômetros.
      if (Math.abs(picker.raycaster.ray.direction.z) < 0.15 || !picker.raycaster.ray.intersectPlane(picker.water, picker.hit)) {
        picker.raycaster.ray.at(camera.position.length(), picker.hit);
        picker.hit.z = 0;
      }
      const state = motion.current;
      // A água continua além do enquadramento. Amplie a área navegável quando
      // a perspectiva levar o clique para fora dos limites iniciais do plano.
      state.bounds.x = Math.max(state.bounds.x, Math.abs(picker.hit.x) + 0.05);
      state.bounds.y = Math.max(state.bounds.y, Math.abs(picker.hit.y) + 0.05);
      adicionarComidas(state, picker.hit.x / state.bounds.x, picker.hit.y / state.bounds.y, quantidade);
      return true;
    };
    return () => { pickFoodRef.current = () => false; };
  }, [camera, motion, picker, pickFoodRef]);

  useFrame(() => {
    const state = motion.current;
    let extent = Math.hypot(state.position.x, state.position.y) + 4 * state.escala;
    for (const point of [...state.foods, ...state.wake]) extent = Math.max(extent, Math.hypot(point.x, point.y) + 1);
    // Todos os pontos ficam à frente da câmera em qualquer orientação.
    const distance = Math.max(CAMERA_DISTANCE, extent + 2);
    camera.quaternion.set(state.orientation.x, state.orientation.y, state.orientation.z, state.orientation.w);
    camera.position.set(0, 0, distance).applyQuaternion(camera.quaternion);
    if (camera instanceof PerspectiveCamera) {
      const radius = Math.min(size.width * 0.25, size.height * 0.16);
      camera.fov = 2 * Math.atan(size.height / (2 * radius * distance)) * 180 / Math.PI;
      camera.near = 0.01;
      camera.far = distance + extent + 100;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    if (rotationLabel.current) rotationLabel.current.textContent = state.yaw.toFixed(3);
  }, -2);

  return null;
}
