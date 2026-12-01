import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeIce, iceMaterials } from "./ice";
import { live } from "../store";
import { heightAt } from "./Terrain";

const POOL = 140;

// Pool of ice fragments that spray out, tumble, bounce once and melt away.
export default function Bursts() {
  const ref = useRef();
  const geo = useMemo(() => new THREE.TetrahedronGeometry(0.09, 0), []);
  const mat = useMemo(() => makeIce({ color: "#dff6ff", radius: 0.09, height: 0.18, glow: 0.6, opacity: 0.95 }), []);
  useEffect(() => () => iceMaterials.delete(mat), [mat]);
  const parts = useMemo(
    () => Array.from({ length: POOL }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: 0, s: 1 })),
    []
  );
  const cursor = useRef(0);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);
  const hidden = useMemo(() => new THREE.Matrix4().makeScale(0, 0, 0), []);
  const color = useMemo(() => new THREE.Color(), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    while (live.bursts.length) {
      const b = live.bursts.shift();
      color.set(b.color);
      mat.uniforms.uColor.value.copy(color);
      for (let k = 0; k < b.count; k++) {
        const it = parts[cursor.current++ % POOL];
        const a = Math.random() * Math.PI * 2;
        const up = 2.5 + Math.random() * 3.5;
        const out = 1 + Math.random() * 2.8;
        it.life = 1;
        it.p.set(b.p[0], b.p[1], b.p[2]);
        it.v.set(Math.cos(a) * out, up, Math.sin(a) * out);
        it.r.set(Math.random() * 6, Math.random() * 6, 0);
        it.w = (Math.random() - 0.5) * 14;
        it.s = 0.5 + Math.random() * 1.2;
      }
    }
    let any = false;
    parts.forEach((it, i) => {
      if (it.life <= 0) {
        ref.current.setMatrixAt(i, hidden);
        return;
      }
      any = true;
      it.life -= dt * 0.55;
      it.v.y -= 9.8 * dt;
      it.p.addScaledVector(it.v, dt);
      const ground = heightAt(it.p.x, it.p.z) + 0.05;
      if (it.p.y < ground) {
        it.p.y = ground;
        it.v.y *= -0.3;
        it.v.x *= 0.6;
        it.v.z *= 0.6;
      }
      it.r.x += it.w * dt;
      it.r.y += it.w * 0.7 * dt;
      q.setFromEuler(it.r);
      sc.setScalar(it.s * Math.min(1, it.life * 2.5));
      m.compose(it.p, q, sc);
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.visible = any;
  });

  return <instancedMesh ref={ref} args={[geo, mat, POOL]} frustumCulled={false} />;
}
