import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getState, live } from "../store";
import { RING_RADIUS } from "./Shards";

const v = (x, y, z) => new THREE.Vector3(x, y, z);

// Camera keyframes for the four chapters. Each segment is a quadratic curve
// so the camera swings around the monolith instead of flying through it.
export default function CameraRig({ ringCenter, narrow, reduced }) {
  const path = useMemo(() => {
    const [cx, cy, cz] = ringCenter;
    const back = narrow ? 5.4 : 4.2;
    // On wide screens the camera sits left of the ring so the front shard
    // lands to the right of the project list.
    const ox = narrow ? 0 : -1.5;
    const stops = [
      { pos: v(narrow ? 0 : -1.5, 1.0, narrow ? 8 : 6.4), look: v(narrow ? 0 : -1.5, 0.7, 0) },
      { pos: v(cx + ox, cy + 0.8, cz + RING_RADIUS + back), look: v(cx + ox, cy + (narrow ? -0.4 : 0.1), cz + RING_RADIUS * 0.3) },
      { pos: v(-4.6, 3.4, -2.5), look: v(3, 6, -45) },
      { pos: v(narrow ? 0 : -2.2, 1.0, narrow ? 6.2 : 5.2), look: v(narrow ? 0 : -2.2, narrow ? 1.6 : 0.8, 0) },
    ];
    const controls = [v(3.6, 1.5, 1.8), v(-2.5, 2.6, -5), v(-4.5, 2, 5)];
    return { stops, controls };
  }, [ringCenter, narrow]);

  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), cur: new THREE.Vector3(0, 0.45, 0), shift: 0 }), []);

  useFrame(({ camera }, dt) => {
    const { stops, controls } = path;
    const s = Math.min(live.stage, 2.9999);
    const i = Math.floor(s);
    const f = THREE.MathUtils.smootherstep(s - i, 0, 1);
    const a = stops[i], b = stops[i + 1], c = controls[i];
    // quadratic bezier
    const u = 1 - f;
    tmp.pos.set(0, 0, 0).addScaledVector(a.pos, u * u).addScaledVector(c, 2 * u * f).addScaledVector(b.pos, f * f);
    tmp.look.lerpVectors(a.look, b.look, f);

    // slide the view left when the project panel covers the right side
    const panelOpen = getState().openProject !== null && !narrow;
    tmp.shift = THREE.MathUtils.damp(tmp.shift, panelOpen ? 2.2 : 0, 3, dt);
    tmp.pos.x += tmp.shift;
    tmp.look.x += tmp.shift;

    tmp.pos.x += live.pointer.x * 0.35;
    tmp.pos.y += live.pointer.y * 0.18;

    if (reduced) {
      camera.position.copy(tmp.pos);
      tmp.cur.copy(tmp.look);
    } else {
      const k = 1 - Math.exp(-3.2 * dt);
      camera.position.lerp(tmp.pos, k);
      tmp.cur.lerp(tmp.look, k);
    }
    camera.lookAt(tmp.cur);
  });
  return null;
}
