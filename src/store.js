// A tiny mutable store shared between the DOM overlay and the WebGL scene.
// The 3D scene reads it every frame (no React re-renders); UI that needs to
// re-render subscribes through useStore().
import { useSyncExternalStore } from "react";

export const live = {
  // 0 = hero, 1 = work, 2 = about, 3 = contact. Fractional while scrolling.
  stage: 0,
  // 0..1 progress through the work section, drives the shard ring.
  workProgress: 0,
  // Normalised pointer, -1..1.
  pointer: { x: 0, y: 0 },
};

let state = {
  focusedProject: 0, // project nearest the camera in the shard ring
  hoveredProject: null, // shard under the pointer
  openProject: null, // project shown in the detail panel
  ready: false, // intro loader finished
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
