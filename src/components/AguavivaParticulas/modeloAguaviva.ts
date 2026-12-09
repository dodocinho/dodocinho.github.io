export const ESCALA_AGUAVIVA = 0.5;
export type QuantidadeComida = 1 | 5 | 20;
export const BELL_PARTICLE_COUNT = 1200;
export const CAMERA_DISTANCE = 3.7 / 0.6;
export const BELL_BOTTOM = -0.5;
export const TENTACLE_COUNT = 16;
export const PARTICLES_PER_TENTACLE = 48;
export const TENTACLE_PARTICLE_COUNT = TENTACLE_COUNT * PARTICLES_PER_TENTACLE;
export const PARTICLE_COUNT = BELL_PARTICLE_COUNT + TENTACLE_PARTICLE_COUNT;

export const LIMITE_PARTICULAS = 10000;

// Ganhos decrescentes: +100 na primeira comida, +90 na segunda, e assim
// por diante, até o limite de partículas.
export function crescimentoAguaviva(comidas: number) {
  const particulas = Math.min(LIMITE_PARTICULAS,
    PARTICLE_COUNT + Math.round(850 * Math.log1p(Math.max(0, comidas) / 8)));
  // Crescimento pela área: o corpo aumenta mais sem concentrar tantos pontos.
  return { particulas, escala: ESCALA_AGUAVIVA * Math.sqrt(particulas / PARTICLE_COUNT) };
}

export function distribuirParticulas(total: number) {
  const cupula = Math.round(total * BELL_PARTICLE_COUNT / PARTICLE_COUNT);
  return { cupula, tentaculos: total - cupula };
}

export function createBellAttributes(quantidade = BELL_PARTICLE_COUNT) {
  const positions = new Float32Array(quantidade * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  // y = 1 até -0.5 conserva 3/4 da superfície esférica. Passos iguais em y
  // e o ângulo áureo mantêm a distribuição de Fibonacci uniforme na cúpula.
  for (let index = 0; index < quantidade; index++) {
    const y = 1 - (index / (quantidade - 1)) * (1 - BELL_BOTTOM);
    const radius = Math.sqrt(1 - y * y);
    positions.set([Math.cos(goldenAngle * index) * radius, y, Math.sin(goldenAngle * index) * radius], index * 3);
  }
  return positions;
}

export function createTentacleAttributes(quantidade = TENTACLE_PARTICLE_COUNT) {
  const positions = new Float32Array(quantidade * 3);
  const roots = new Float32Array(quantidade * 3);
  const lengths = new Float32Array(quantidade);
  const seeds = new Float32Array(quantidade);
  const widths = new Float32Array(quantidade);
  const rimRadius = Math.sqrt(1 - BELL_BOTTOM ** 2);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  // Cada tentáculo é uma sequência de pontos. O ângulo áureo distribui uma
  // pequena espessura ao redor da curva, sem formar uma superfície contínua.
  let vertex = 0;
  for (let strand = 0; strand < TENTACLE_COUNT; strand++) {
    const inner = strand >= 12;
    const angle = inner ? ((strand - 12) / 4) * Math.PI * 2 + 0.4 : (strand / 12) * Math.PI * 2;
    const radius = inner ? 0.32 : rimRadius;
    const seed = strand * goldenAngle;
    const length = inner ? 2.05 + Math.sin(seed) * 0.2 : 1.75 + Math.sin(seed + 0.7) * 0.4;
    const width = inner ? 0.045 : 0.012;

    const pontos = Math.floor(quantidade / TENTACLE_COUNT) + (strand < quantidade % TENTACLE_COUNT ? 1 : 0);
    for (let particle = 0; particle < pontos; particle++, vertex++) {
      const around = particle * goldenAngle + seed;
      // position guarda o progresso na curva e a posição na seção do fio.
      positions.set([particle / (pontos - 1), Math.cos(around), Math.sin(around)], vertex * 3);
      roots.set([Math.cos(angle) * radius, BELL_BOTTOM, Math.sin(angle) * radius], vertex * 3);
      lengths[vertex] = length;
      seeds[vertex] = seed;
      widths[vertex] = width;
    }
  }
  return { positions, roots, lengths, seeds, widths };
}
