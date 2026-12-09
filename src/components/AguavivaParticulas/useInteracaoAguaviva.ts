import { useEffect, useRef, useState, type PointerEvent, type MouseEvent, type KeyboardEvent } from "react";
import type { PickFood } from "./CameraCena";
import type { QuantidadeComida } from "./modeloAguaviva";
import { adicionarComidas, createAguavivaMotion } from "./simulacaoAguaviva";

export function useInteracaoAguaviva(onFeed: () => void, quantidade: QuantidadeComida) {
  const stageRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef<HTMLSpanElement>(null);
  const motion = useRef(createAguavivaMotion());
  const invalidateRef = useRef<() => void>(() => {});
  const pickFoodRef = useRef<PickFood>(() => false);
  const drag = useRef<{ id: number; x: number; y: number; startX: number; startY: number } | null>(null);
  const moved = useRef(false);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(stage);
    function onVisibilityChange() { setTabVisible(!document.hidden); }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  function rotate(yaw: number, pitch: number) {
    const state = motion.current;
    state.yaw += yaw;
    state.pitch += pitch;
    const sx = Math.sin(-pitch / 2), cx = Math.cos(pitch / 2);
    const sy = Math.sin(-yaw / 2), cy = Math.cos(yaw / 2);
    const d = { x: sx * cy, y: cx * sy, z: sx * sy, w: cx * cy };
    const q = state.orientation;
    const x = q.w*d.x + q.x*d.w + q.y*d.z - q.z*d.y;
    const y = q.w*d.y - q.x*d.z + q.y*d.w + q.z*d.x;
    const z = q.w*d.z + q.x*d.y - q.y*d.x + q.z*d.w;
    const w = q.w*d.w - q.x*d.x - q.y*d.y - q.z*d.z;
    const length = Math.hypot(x, y, z, w);
    state.orientation = { x: x/length, y: y/length, z: z/length, w: w/length };
    invalidateRef.current();
  }

  const interactionProps = {
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (!event.isPrimary || event.button !== 0) return;
      moved.current = false;
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY };
      motion.current.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLButtonElement>) {
      if (!event.isPrimary) return;
      const box = event.currentTarget.getBoundingClientRect();
      // O shader usa a origem inferior esquerda da projeção WebGL.
      motion.current.pointer = { x: event.clientX - box.left, y: box.bottom - event.clientY };
      const current = drag.current;
      if (current?.id === event.pointerId) {
        if (Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 5) moved.current = true;
        rotate((event.clientX - current.x) * 0.009, (event.clientY - current.y) * 0.007);
        current.x = event.clientX;
        current.y = event.clientY;
      }
      invalidateRef.current();
    },
    onPointerUp(event: PointerEvent<HTMLButtonElement>) {
      if (drag.current?.id !== event.pointerId) return;
      drag.current = null;
      motion.current.dragging = false;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      if (event.pointerType !== "mouse") motion.current.pointer = null;
      invalidateRef.current();
    },
    onPointerCancel() {
      drag.current = null;
      moved.current = true;
      motion.current.dragging = false;
      motion.current.pointer = null;
      invalidateRef.current();
    },
    onLostPointerCapture() {
      if (drag.current) interactionProps.onPointerCancel();
    },
    onPointerLeave() {
      if (drag.current) return;
      motion.current.pointer = null;
      invalidateRef.current();
    },
    onClick(event: MouseEvent<HTMLButtonElement>) {
      if (event.detail > 0 && moved.current) { moved.current = false; return; }
      const box = event.currentTarget.getBoundingClientRect();
      const state = motion.current;
      if (event.detail === 0) {
        // Enter/espaço oferecem comida à frente da medusa no plano da água.
        adicionarComidas(state, (state.position.x - Math.sin(state.heading) * 1.8) / state.bounds.x,
          (state.position.y + Math.cos(state.heading) * 1.8) / state.bounds.y, quantidade);
      } else {
        const x = ((event.clientX - box.left) / box.width) * 2 - 1;
        const y = 1 - ((event.clientY - box.top) / box.height) * 2;
        if (!pickFoodRef.current(x, y, quantidade)) return;
      }
      invalidateRef.current();
      onFeed();
    },
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      const directions: Record<string, [number, number]> = {
        ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1],
      };
      const direction = directions[event.key];
      if (!direction) return;
      event.preventDefault();
      rotate(...direction);
    },
  };

  return { stageRef, rotationRef, motion, invalidateRef, pickFoodRef, interactionProps, active: visible && tabVisible };
}
