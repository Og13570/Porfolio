import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { live } from "../store";
import { iceMaterials } from "./ice";

// Advances every ice material's clock and projects the pointer into the
// scene so the snow can swirl away from it.
export default function Interaction() {
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const v = useMemo(() => new THREE.Vector2(), []);
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime;
    iceMaterials.forEach((m) => (m.uniforms.uTime.value = t));
    v.set(live.pointer.x, live.pointer.y);
    ray.setFromCamera(v, camera);
    const p = ray.ray.at(4.5, new THREE.Vector3());
    live.pointerWorld[0] = p.x;
    live.pointerWorld[1] = p.y;
    live.pointerWorld[2] = p.z;
  });
  return null;
}
