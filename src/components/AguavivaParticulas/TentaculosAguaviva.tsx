import { useMemo } from "react";
import { AdditiveBlending } from "three";
import { SPINE_SAMPLES, SPINE_LENGTH } from "./colunaAguaviva";
import { createTentacleAttributes } from "./modeloAguaviva";
import { useMaterialAguaviva, type AguavivaMaterialProps } from "./useMaterialAguaviva";
import palette from "./shaders/palette.glsl?raw";
import deformation from "./shaders/jellyfish.glsl?raw";
import vertex from "./shaders/tentacles.vert.glsl?raw";
import fragment from "./shaders/particles.frag.glsl?raw";

const vertexShader = `#define SPINE_SAMPLES ${SPINE_SAMPLES}\n#define SPINE_LENGTH ${SPINE_LENGTH.toFixed(1)}\n${palette}\n${deformation}\n${vertex}`;

export default function TentaculosAguaviva({ quantidade, ...props }: AguavivaMaterialProps & { quantidade: number }) {
  const geometry = useMemo(() => createTentacleAttributes(quantidade), [quantidade]);
  const { material, uniforms } = useMaterialAguaviva(props);

  return (
    <points frustumCulled={false}>
      <bufferGeometry key={quantidade}>
        <bufferAttribute attach="attributes-position" args={[geometry.positions, 3]} />
        <bufferAttribute attach="attributes-root" args={[geometry.roots, 3]} />
        <bufferAttribute attach="attributes-strandLength" args={[geometry.lengths, 1]} />
        <bufferAttribute attach="attributes-seed" args={[geometry.seeds, 1]} />
        <bufferAttribute attach="attributes-strandWidth" args={[geometry.widths, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
