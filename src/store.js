// A tiny mutable store shared between the DOM overlay and the WebGL scene.
// The 3D scene reads `live` every frame (no React re-renders); UI that needs
// to re-render subscribes through useStore().
import { useSyncExternalStore } from "react";

export const PALETTE = ["#4FE8FF", "#8C6CFF", "#9FF5D8", "#FFB8A8"];

export const live = {
  stage: 0, // 0 hero, 1 work, 2 about, 3 contact — fractional while scrolling
  workProgress: 0, // 0..1 through the work section
  pointer: { x: 0, y: 0 }, // normalised -1..1
  pointerWorld: [0, 0, 0], // pointer projected into the scene
  pulse: 0, // monolith shock, decays to 0
  flare: 0, // aurora brightness boost, decays to 0
  coreIndex: 0, // which PALETTE colour the monolith holds
  snowBoost: 0, // 0 calm, 1 blizzard
  ripples: [], // { x, z, t, color } shockwaves on the snow
  bursts: [], // pending ice-shard bursts { p: [x,y,z], color, count }
};

export const now = () => performance.now() / 1000;

export function ripple(x, z, color = PALETTE[live.coreIndex]) {
  live.ripples = [...live.ripples, { x, z, t: now(), color }].slice(-3);
}
export function burst(p, color, count = 18) {
  live.bursts.push({ p, color, count });
}

let state = {
  focusedProject: 0,
  hoveredProject: null,
  openProject: null,
  ready: false,
  sound: false,
  terminalOpen: false,
};
const listeners = new Set();

export function setState(patch) {
  const next = typeof patch === "function" ? patch(state) : patch;
  let changed = false;
  for (const k in next) if (state[k] !== next[k]) changed = true;
  if (!changed) return;
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function getState() {
  return state;
}

export function useStore(selector) {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(state)
  );
}
