import { ESCALA_AGUAVIVA, crescimentoAguaviva, type QuantidadeComida } from "./modeloAguaviva";
// Aproximação visual: impulsos de contração, deslizamento e viradas com inércia.
import { advanceSpine, createSpine, type SpineNode } from "./colunaAguaviva";

// Estado independente de React/Three para manter a simulação verificável.
export const MAX_FOOD = 240;
export const MAX_WAKE = 120;
export const BELL_WAVE_LAG = 1.8;
export const CROWN_TRAVEL = 0.11;
export const MIN_TURN_RADIUS = 1.1;
// Fases em radianos, compartilhadas com os shaders.
export const ATAQUE_IMPULSO = 0.95;
export const FIM_IMPULSO = 4.0;
const TAU = Math.PI * 2;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

// Ataque curto e relaxamento longo, sem saltos entre ciclos.
export function ondaImpulso(fase: number) {
  const ciclo = ((fase % TAU) + TAU) % TAU;
  const suavizar = (valor: number) => {
    const t = clamp(valor, 0, 1);
    return t * t * (3 - 2 * t);
  };
  return suavizar(ciclo / ATAQUE_IMPULSO)
    * (1 - suavizar((ciclo - ATAQUE_IMPULSO) / (FIM_IMPULSO - ATAQUE_IMPULSO)));
}

type Point = { x: number; y: number };
export type FoodParticle = Point & {
  id: number;
  seed: number;
  age: number;
  velocity: Point;
  capture: number;
};
export type WakeParticle = Point & { velocity: Point; age: number; life: number };
export type AguavivaMotion = {
  orientation: { x: number; y: number; z: number; w: number };
  yaw: number;
  pitch: number;
  time: number;
  accumulator: number;
  pulse: number;
  pulseTarget: number;
  dragging: boolean;
  pointer: Point | null;
  bounds: Point;
  enquadrada: boolean;
  position: Point;
  velocity: Point;
  speed: number;
  comidasConsumidas: number;
  escala: number;
  curvature: number;
  spine: SpineNode[];
  heading: number;
  turn: number;
  phase: number;
  contraction: number;
  stroke: number;
  activity: number;
  foods: FoodParticle[];
  wake: WakeParticle[];
  targetId: number | null;
  navigatingFoodId: number | null;
  navigationTime: number;
  approach: Point | null;
  nextId: number;
  wakeClock: number;
};

export function createAguavivaMotion(): AguavivaMotion {
  const heading = 0.95;
  const position = { x: 3, y: -1.25 };
  const state: AguavivaMotion = {
    orientation: { x: 0, y: 0, z: 0, w: 1 }, yaw: 0, pitch: 0, time: 0, accumulator: 0, pulse: 0, pulseTarget: 0, dragging: false, pointer: null,
    bounds: { x: 5, y: 2.5 }, enquadrada: false,
    position, velocity: { x: 0, y: 0 }, speed: 0, curvature: 0, spine: createSpine(position, heading),
    comidasConsumidas: 0, escala: ESCALA_AGUAVIVA,
    heading, turn: 0, phase: 0, contraction: 0, stroke: 0, activity: 0,
    foods: [], wake: [], targetId: null, navigatingFoodId: null, navigationTime: 0, approach: null, nextId: 1, wakeClock: 0,
  };
  addFood(state, -0.78, 0.72, 1);
  return state;
}

export function resizeWater(state: AguavivaMotion, width: number, height: number) {
  const scaleX = width / state.bounds.x;
  const scaleY = height / state.bounds.y;
  const shiftX = state.position.x * (scaleX - 1);
  const shiftY = state.position.y * (scaleY - 1);
  state.position.x *= scaleX;
  state.position.y *= scaleY;
  if (state.approach) { state.approach.x *= scaleX; state.approach.y *= scaleY; }
  for (const particle of [...state.foods, ...state.wake]) {
    particle.x *= scaleX;
    particle.y *= scaleY;
  }
  for (const node of state.spine) {
    // Mudar o enquadramento desloca o corpo inteiro sem esticar os tentáculos.
    node.x += shiftX;
    node.y += shiftY;
    node.previousX += shiftX;
    node.previousY += shiftY;
  }
  state.bounds = { x: width, y: height };
  if (!state.enquadrada) {
    // Enquadra uma única vez, já com as dimensões reais da cena. A margem
    // reserva espaço para os tentáculos também no formato estreito do celular.
    state.position = {
      x: Math.max(0, Math.min(width * 0.7, width - 1.35)),
      y: -Math.max(0, Math.min(height * 0.6, height - 1.35)),
    };
    const comida = state.foods[0];
    if (comida) state.heading = Math.atan2(state.position.x - comida.x, comida.y - state.position.y);
    state.spine = createSpine(state.position, state.heading);
    state.enquadrada = true;
  }
  state.pointer = null;
}

// Coordenadas normalizadas preservam o ponto do clique em qualquer tamanho de tela.
export function addFood(state: AguavivaMotion, x: number, y: number, seed = Math.random() * TAU) {
  const food: FoodParticle = {
    id: state.nextId++, x: clamp(x, -1, 1) * state.bounds.x, y: clamp(y, -1, 1) * state.bounds.y,
    seed, age: 0, capture: 0, velocity: { x: 0, y: 0 },
  };
  if (state.foods.length >= MAX_FOOD) state.foods.shift();
  state.foods.push(food);
  return food;
}

// O primeiro ponto fica no clique; os demais formam uma nuvem pequena.
export function adicionarComidas(state: AguavivaMotion, x: number, y: number, quantidade: QuantidadeComida) {
  const centroX = x * state.bounds.x;
  const centroY = y * state.bounds.y;
  const raio = quantidade === 1 ? 0 : 0.12 * Math.sqrt(quantidade);
  const fase = Math.random() * TAU;
  state.bounds.x = Math.max(state.bounds.x, Math.abs(centroX) + raio + 0.05);
  state.bounds.y = Math.max(state.bounds.y, Math.abs(centroY) + raio + 0.05);
  for (let i = 0; i < quantidade; i++) {
    const distancia = raio * Math.sqrt(i / quantidade);
    const angulo = fase + i * Math.PI * (3 - Math.sqrt(5));
    addFood(state, (centroX + Math.cos(angulo) * distancia) / state.bounds.x,
      (centroY + Math.sin(angulo) * distancia) / state.bounds.y);
  }
}

export function getCrownPosition(state: AguavivaMotion) {
  const effort = 0.4 + state.activity * 0.6;
  const height = 1 - state.contraction * CROWN_TRAVEL * effort + state.pulse * 0.07;
  // A senoide pode deslocar a ponta alguns pixels; a tolerância de contato
  // cobre também a variação quando essa ondulação está desativada.
  const lateral = Math.sin(height * 2.4 - state.time * 1.6) * (0.012 + state.activity * 0.065);
  return {
    x: state.position.x - (Math.sin(state.heading) * height - Math.cos(state.heading) * lateral) * state.escala,
    y: state.position.y + (Math.cos(state.heading) * height + Math.sin(state.heading) * lateral) * state.escala,
  };
}

// A captura cobre a cúpula, não só a ponta nem apenas o alvo da navegação.
function centroCabeca(state: AguavivaMotion): Point {
  const coroa = getCrownPosition(state);
  return {
    x: state.position.x + (coroa.x - state.position.x) * 0.25,
    y: state.position.y + (coroa.y - state.position.y) * 0.25,
  };
}

function capturarComidas(state: AguavivaMotion, inicio: Point, fim: Point) {
  const dx = fim.x - inicio.x;
  const dy = fim.y - inicio.y;
  const comprimento2 = dx * dx + dy * dy;
  for (const food of state.foods) {
    if (food.capture > 0) continue;
    // Varre o caminho entre passos para não atravessar comida ao acelerar.
    const t = comprimento2 > 0
      ? clamp(((food.x - inicio.x) * dx + (food.y - inicio.y) * dy) / comprimento2, 0, 1)
      : 0;
    if (Math.hypot(food.x - inicio.x - dx * t, food.y - inicio.y - dy * t) < state.escala * 0.92) {
      food.capture = 0.001;
      if (state.targetId === food.id) state.targetId = null;
    }
  }
}

function step(state: AguavivaMotion, dt: number) {
  state.time += dt;
  let eaten = 0;
  // Ruído suave e contínuo: a direção varia sem sortear saltos a cada quadro.
  for (const food of state.foods) {
    food.age += dt;
    if (food.capture > 0) {
      food.capture = Math.min(1, food.capture + dt * 14);
    } else {
      const t = state.time;
      const vx = (Math.sin(t * 0.43 + food.seed) + Math.sin(t * 0.79 + food.seed * 2.1) * 0.45) * 0.055;
      const vy = (Math.cos(t * 0.37 + food.seed * 1.3) + Math.sin(t * 0.67 + food.seed) * 0.45) * 0.045;
      food.velocity.x = damp(food.velocity.x, vx, 1.5, dt);
      food.velocity.y = damp(food.velocity.y, vy, 1.5, dt);
      food.x = clamp(food.x + food.velocity.x * dt, -state.bounds.x + 0.03, state.bounds.x - 0.03);
      food.y = clamp(food.y + food.velocity.y * dt, -state.bounds.y + 0.03, state.bounds.y - 0.03);
    }
  }
  state.foods = state.foods.filter(food => {
    if (food.capture < 1) return true;
    eaten++;
    state.pulseTarget = 0.3;
    return false;
  });
  state.comidasConsumidas += eaten;
  state.escala = damp(state.escala, crescimentoAguaviva(state.comidasConsumidas).escala, 3, dt);
  const cabecaAnterior = centroCabeca(state);
  capturarComidas(state, cabecaAnterior, cabecaAnterior);
  // Reavalia a proximidade a cada passo, inclusive ao inserir novas comidas.
  let target: FoodParticle | undefined;
  let closest = Infinity;
  for (const food of state.foods) {
    const distance = Math.hypot(food.x - cabecaAnterior.x, food.y - cabecaAnterior.y);
    if (food.capture === 0 && distance < closest) { closest = distance; target = food; }
  }
  state.targetId = target?.id ?? null;

  const foodDx = target ? target.x - state.position.x : 0;
  const foodDy = target ? target.y - state.position.y : 0;
  const foodDistance = Math.hypot(foodDx, foodDy);
  const changedTarget = state.navigatingFoodId !== (target?.id ?? null);
  if (changedTarget) {
    state.navigatingFoodId = target?.id ?? null;
    state.navigationTime = state.time;
    state.approach = null;
  }
  const bearing = Math.atan2(-foodDx, foodDy) - state.heading;
  const angle = Math.abs(Math.atan2(Math.sin(bearing), Math.cos(bearing)));
  // Se a deriva fizer a primeira aproximação passar ao lado, abra outra volta.
  const missedApproach = !state.approach && state.time - state.navigationTime > 6 && angle > 0.9;
  if (target && (changedTarget || missedApproach)) {
    if (foodDistance < 2.4 && angle > 0.25) {
      state.navigationTime = state.time;
      // Comida dentro do raio da curva pede espaço para uma aproximação frontal.
      // O ponto fica à frente, para abrir a volta sem ré nem pivô no lugar.
      const x = state.position.x - Math.sin(state.heading) * 2.8 - target.x;
      const y = state.position.y + Math.cos(state.heading) * 2.8 - target.y;
      const length = Math.hypot(x, y);
      state.approach = { x: target.x + x / length * 3.2, y: target.y + y / length * 3.2 };
    }
  }
  if (state.approach && (foodDistance > 3 || Math.hypot(state.approach.x - state.position.x, state.approach.y - state.position.y) < 0.3)) {
    state.approach = null;
  }
  const destination = state.approach ?? target;
  const dx = destination ? destination.x - state.position.x : 0;
  const dy = destination ? destination.y - state.position.y : 0;
  const distance = Math.hypot(dx, dy);
  const desiredHeading = destination ? Math.atan2(-dx, dy) : state.heading;
  const error = Math.atan2(Math.sin(desiredHeading - state.heading), Math.cos(desiredHeading - state.heading));
  const speed = state.speed;
  state.activity = damp(state.activity, Math.min(1, speed / 0.85 + (target ? 0.15 : 0)), 2.5, dt);
  // Fases contínuas: nenhuma onda volta a zero ao completar um ciclo.
  state.phase += dt * (2.4 + state.activity * 2.6);
  state.contraction = ondaImpulso(state.phase);
  // A cabeça avança no começo da contração; a deformação segue pelo corpo.
  state.stroke = state.contraction;
  const desiredSpeed = target ? Math.min(1.15, 0.6 + distance * 0.2) * (0.42 + state.stroke * 1.25) : 0;
  // A contração dá um empurrão curto; depois a água reduz a velocidade.
  const resposta = !target ? 2.2 : desiredSpeed > state.speed ? 8 : 2.8;
  state.speed = damp(state.speed, desiredSpeed, resposta, dt);
  // A curva depende da distância percorrida, não apenas do tempo. Sem avanço,
  // não há giro; o raio mínimo desenha um anzol quando o destino fica atrás.
  const desiredCurvature = target ? clamp(error * 1.8, -1 / MIN_TURN_RADIUS, 1 / MIN_TURN_RADIUS) : 0;
  state.curvature = damp(state.curvature, desiredCurvature, 2.8, dt);
  state.turn = state.curvature * state.speed;
  state.heading += state.turn * dt;
  const forwardX = -Math.sin(state.heading);
  const forwardY = Math.cos(state.heading);
  state.velocity.x = forwardX * state.speed;
  state.velocity.y = forwardY * state.speed;
  state.position.x += state.velocity.x * dt;
  state.position.y += state.velocity.y * dt;
  capturarComidas(state, cabecaAnterior, centroCabeca(state));

  advanceSpine(state.spine, state.position, state.heading, state.activity, dt, state.escala);
  state.pulse = damp(state.pulse, state.pulseTarget, 6, dt);
  state.pulseTarget *= Math.exp(-2.2 * dt);
  state.wakeClock += dt * state.activity * 24;
  if (state.wakeClock >= 1 && speed > 0.08) {
    state.wakeClock %= 1;
    const side = Math.sin(state.time * 29.7) * 0.75;
    if (state.wake.length >= MAX_WAKE) state.wake.shift();
    state.wake.push({
      x: state.position.x - forwardX * 0.65 + forwardY * side,
      y: state.position.y - forwardY * 0.65 - forwardX * side,
      velocity: { x: -forwardX * 0.16 + forwardY * side * 0.18, y: -forwardY * 0.16 - forwardX * side * 0.18 },
      age: 0, life: 1.8,
    });
  }
  for (const particle of state.wake) {
    particle.age += dt;
    particle.x += particle.velocity.x * dt;
    particle.y += particle.velocity.y * dt;
  }
  state.wake = state.wake.filter(particle => particle.age < particle.life);
  return eaten;
}

export function advanceAguaviva(state: AguavivaMotion, elapsed: number) {
  // A cadeia usa passos fixos. Um resto de quadro minúsculo amplificaria a
  // velocidade calculada depois das correções de comprimento dos segmentos.
  const timestep = 1 / 60;
  state.accumulator += clamp(elapsed, 0, 0.1);
  let eaten = 0;
  while (state.accumulator + 1e-10 >= timestep) {
    eaten += step(state, timestep);
    state.accumulator = Math.max(0, state.accumulator - timestep);
  }
  return eaten;
}
