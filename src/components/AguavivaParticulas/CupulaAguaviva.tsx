import { useMemo } from "react";
import { AdditiveBlending } from "three";
import { createBellAttributes } from "./modeloAguaviva";
import { useMaterialAguaviva, type AguavivaMaterialProps } from "./useMaterialAguaviva";
import palette from "./shaders/palette.glsl?raw";
import deformation from "./shaders/jellyfish.glsl?raw";
import vertex from "./shaders/bell.vert.glsl?raw";
import fragment from "./shaders/particles.frag.glsl?raw";

const vertexShader = `${palette}\n${deformation}\n${vertex}`;

export default function CupulaAguaviva({ quantidade, ...props }: AguavivaMaterialProps & { quantidade: number }) {
  const positions = useMemo(() => createBellAttributes(quantidade), [quantidade]);
  const { material, uniforms } = useMaterialAguaviva(props);

  return (
    <points frustumCulled={false}>
      <bufferGeometry key={quantidade}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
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
