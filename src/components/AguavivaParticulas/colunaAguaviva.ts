import { BELL_BOTTOM, ESCALA_AGUAVIVA } from "./modeloAguaviva";

export const SPINE_SAMPLES = 16;
export const SPINE_LENGTH = 2.4;
const SEGMENT_LENGTH = SPINE_LENGTH * ESCALA_AGUAVIVA / (SPINE_SAMPLES - 1);
type Point = { x: number; y: number };
export type SpineNode = Point & { vx: number; vy: number; previousX: number; previousY: number };

export function createSpine(position: Point, heading: number): SpineNode[] {
  return Array.from({ length: SPINE_SAMPLES }, (_, index) => {
    const distance = -BELL_BOTTOM * ESCALA_AGUAVIVA + index * SEGMENT_LENGTH;
    const x = position.x + Math.sin(heading) * distance;
    const y = position.y - Math.cos(heading) * distance;
    return { x, y, previousX: x, previousY: y, vx: 0, vy: 0 };
  });
}

export function advanceSpine(nodes: SpineNode[], position: Point, heading: number, activity: number, dt: number, escala = ESCALA_AGUAVIVA) {
  const comprimentoSegmento = SPINE_LENGTH * escala / (SPINE_SAMPLES - 1);
  const backX = Math.sin(heading);
  const backY = -Math.cos(heading);
  const root = nodes[0];
  root.x = position.x - backX * BELL_BOTTOM * escala;
  root.y = position.y - backY * BELL_BOTTOM * escala;
  const drag = Math.exp(-2.6 * dt);

  // Só a raiz acompanha a cabeça imediatamente. Os demais pontos conservam
  // velocidade e recebem a tração dos vizinhos, formando um rastro curvo.
  for (let index = 1; index < nodes.length; index++) {
    const node = nodes[index];
    node.previousX = node.x;
    node.previousY = node.y;
    const distance = index * comprimentoSegmento;
    const relaxation = 0.1 + (1 - activity) * 0.65;
    node.vx = node.vx * drag + (root.x + backX * distance - node.x) * relaxation * dt;
    node.vy = node.vy * drag + (root.y + backY * distance - node.y) * relaxation * dt;
    node.x += node.vx * dt;
    node.y += node.vy * dt;
  }

  // Comprimentos limitados impedem que o rastro estique quando a cabeça acelera.
  // A raiz fica fixa; os outros pontos dividem a correção entre si.
  for (let pass = 0; pass < 8; pass++) {
    for (let index = 1; index < nodes.length; index++) {
      const before = nodes[index - 1];
      const node = nodes[index];
      const dx = node.x - before.x;
      const dy = node.y - before.y;
      const length = Math.hypot(dx, dy) || 0.000001;
      const correction = (length - comprimentoSegmento) / length;
      const weight = index === 1 ? 1 : 0.5;
      node.x -= dx * correction * weight;
      node.y -= dy * correction * weight;
      if (index > 1) {
        before.x += dx * correction * weight;
        before.y += dy * correction * weight;
      }
    }
  }
  for (let index = 1; index < nodes.length; index++) {
    const node = nodes[index];
    node.vx = (node.x - node.previousX) / dt;
    node.vy = (node.y - node.previousY) / dt;
  }
}
