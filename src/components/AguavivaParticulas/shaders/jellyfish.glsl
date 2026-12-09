uniform float uTime;
uniform float uWave;
uniform float uPulse;
uniform vec2 uSize;
uniform vec2 uPointer;

uniform float uPhase;
uniform float uAtaqueImpulso;
uniform float uFimImpulso;
uniform float uActivity;
uniform float uBellLag;
uniform float uCrownTravel;
uniform float uTurn;
uniform float uVelocidade;
uniform float uTamanhoPonto;
uniform float uSine;

// A mesma crista atravessa cúpula e tentáculos, sem reiniciar o ciclo.
float ondaImpulso(float atraso) {
  // Mesmo envelope da simulação: contrai rápido e solta aos poucos.
  float ciclo = mod(uPhase - atraso, 6.28318530718);
  return smoothstep(0.0, uAtaqueImpulso, ciclo)
    * (1.0 - smoothstep(uAtaqueImpulso, uFimImpulso, ciclo));
}

// Raízes e cúpula usam a mesma contração, mais discreta durante o repouso.
vec3 deformBell(vec3 point) {
  float edge = clamp((1.0 - point.y) / 1.5, 0.0, 1.0);
  float angle = atan(point.z, point.x);
  float effort = 0.4 + uActivity * 0.6;
  // Uma faixa de compressão senoidal desce da coroa até a abertura da cúpula.
  float wave = ondaImpulso(edge * uBellLag);
  float contraction = wave * (0.075 + uActivity * mix(0.17, 0.3, uWave));
  float ripple = sin(angle * 7.0 + point.y * 5.0 - uTime * 1.4) * 0.075 * uWave * effort;
  float turnBias = sin(angle) * clamp(uTurn, -1.0, 1.0) * 0.045 * edge;
  float spread = 1.0 - contraction * (0.25 + 0.75 * edge)
    + ripple * edge + turnBias + uPulse * 0.12;

  point.xz *= spread;
  point.y += wave * (0.24 * edge - uCrownTravel * (1.0 - edge)) * effort;
  point.y += sin(angle * 7.0 - uTime * 1.4) * 0.12 * pow(edge, 5.0) * uWave * effort;
  point.y += uPulse * 0.07 * (1.0 - edge);
  return point;
}

// Onda suave atravessa todo o corpo, além da respiração da cúpula.
vec3 waterWave(vec3 point) {
  float amplitude = (0.012 + uActivity * 0.065) * uSine;
  point.x += sin(point.y * 2.4 - uTime * 1.6) * amplitude;
  point.z += cos(point.y * 2.1 - uTime * 1.3) * amplitude * 0.6;
  return point;
}

vec4 projectJellyfish(vec3 point) {
  vec4 projected = projectionMatrix * modelViewMatrix * vec4(waterWave(point), 1.0);
  vec2 screenPosition = (projected.xy / projected.w * 0.5 + 0.5) * uSize;
  vec2 offset = screenPosition - uPointer;
  float distanceToPointer = length(offset);
  if (distanceToPointer > 1.0 && distanceToPointer < 70.0) {
    vec2 force = normalize(offset) * (1.0 - distanceToPointer / 70.0) * 14.0;
    projected.xy += force * 2.0 / uSize * projected.w;
  }
  return projected;
}
