// Shared motion state. One passive scroll listener feeds a smoothed scroll velocity
// (px per 60 fps frame) that any loop can read. No loop runs while the page is still.

type Listener = (v: number) => void;

let velocity = 0;
let lastY = 0;
let lastT = 0;
let raf = 0;
let started = false;
const listeners = new Set<Listener>();

function tick(t: number) {
  const y = window.scrollY;
  const dt = Math.min(64, Math.max(1, t - lastT)) / (1000 / 60);
  const raw = (y - lastY) / dt;
  lastY = y;
  lastT = t;
  velocity += (raw - velocity) * 0.35;
  if (Math.abs(velocity) < 0.05 && raw === 0) velocity = 0;
  listeners.forEach((l) => l(velocity));
  raf = velocity === 0 ? 0 : requestAnimationFrame(tick);
}

function onScroll() {
  if (raf) return;
  lastT = performance.now();
  raf = requestAnimationFrame(tick);
}

export function startScrollVelocity() {
  if (started || typeof window === "undefined") return;
  started = true;
  lastY = window.scrollY;
  window.addEventListener("scroll", onScroll, { passive: true });
}

export const getVelocity = () => velocity;

export function onVelocity(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
