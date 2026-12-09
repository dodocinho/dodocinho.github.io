import { useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, Color, DynamicDrawUsage, type BufferGeometry, type ShaderMaterial } from "three";
import { MAX_FOOD, MAX_WAKE, type AguavivaMotion } from "./simulacaoAguaviva";
import palette from "./shaders/palette.glsl?raw";
import vertex from "./shaders/water.vert.glsl?raw";
import fragment from "./shaders/water.frag.glsl?raw";

const vertexShader = `${palette}\n${vertex}`;

type ParticulasAguaProps = { motion: RefObject<AguavivaMotion>; cyan: string; pink: string };

export default function ParticulasAgua({ motion, cyan, pink }: ParticulasAguaProps) {
  const geometry = useRef<BufferGeometry>(null);
  const material = useRef<ShaderMaterial>(null);
  const gl = useThree(state => state.gl);
  const buffers = useMemo(() => ({
    positions: new Float32Array((MAX_FOOD + MAX_WAKE) * 3),
    sizes: new Float32Array(MAX_FOOD + MAX_WAKE),
    alphas: new Float32Array(MAX_FOOD + MAX_WAKE),
  }), []);
  const uniforms = useMemo(() => ({
    uDpr: { value: 1 }, uCyan: { value: new Color(cyan) }, uPink: { value: new Color(pink) },
  }), [cyan, pink]);

  useFrame(() => {
    if (!geometry.current || !material.current) return;
    let count = 0;
    function write(x: number, y: number, size: number, alpha: number) {
      buffers.positions.set([x, y, 0], count * 3);
      buffers.sizes[count] = size;
      buffers.alphas[count] = alpha;
      count++;
    }
    for (const food of motion.current.foods) {
      write(food.x, food.y, 10 * (1 - food.capture * 0.8), 1 - food.capture);
    }
    for (const particle of motion.current.wake) {
      const life = 1 - particle.age / particle.life;
      write(particle.x, particle.y, 3, life * life * 0.22);
    }
    geometry.current.setDrawRange(0, count);
    for (const attribute of Object.values(geometry.current.attributes)) attribute.needsUpdate = true;
    material.current.uniforms.uDpr.value = gl.getPixelRatio();
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry ref={geometry}>
        <bufferAttribute attach="attributes-position" args={[buffers.positions, 3]} usage={DynamicDrawUsage} />
        <bufferAttribute attach="attributes-pointSize" args={[buffers.sizes, 1]} usage={DynamicDrawUsage} />
        <bufferAttribute attach="attributes-alpha" args={[buffers.alphas, 1]} usage={DynamicDrawUsage} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragment}
        transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
    </points>
  );
}
