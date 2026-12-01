import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { crystalGeometry, mulberry32 } from "./crystal";
import { makeIce, iceMaterials } from "./ice";
import { live, PALETTE, ripple, burst } from "../store";
import { chime, NOTES } from "../audio";

const BASE_Y = 0.6;

// The centrepiece: a cluster of ice crystals holding a light, circled by
// drifting fragments. Click it: it pulses, the fragments scatter, the light
// changes colour and a shockwave runs across the snow.
export default function Monolith() {
  const group = useRef();
  const light = useRef();
  const target = useMemo(() => new THREE.Color(PALETTE[0]), []);

  const crystals = useMemo(
    () =>
      [
        { r: 0.62, h: 2.7, tip: 0.95, seed: 7, p: [0, 0, 0], rot: [0, 0, 0], glow: 1.5, op: 0.62 },
        { r: 0.34, h: 1.35, tip: 0.45, seed: 11, p: [0.82, -0.9, 0.2], rot: [0, 0.4, -0.5], glow: 0.9 },
        { r: 0.27, h: 1.0, tip: 0.38, seed: 23, p: [-0.74, -1.05, 0.35], rot: [0.2, 0, 0.55], glow: 0.8 },
        { r: 0.4, h: 1.7, tip: 0.55, seed: 5, p: [-0.5, -0.78, -0.55], rot: [-0.35, 0.8, 0.3], glow: 1 },
        { r: 0.2, h: 0.75, tip: 0.3, seed: 41, p: [0.44, -1.2, 0.68], rot: [0.6, 0, -0.2], glow: 0.7 },
        { r: 0.25, h: 0.95, tip: 0.32, seed: 57, p: [0.2, -1.12, -0.78], rot: [-0.55, 0, 0.25], glow: 0.7 },
        { r: 0.16, h: 0.55, tip: 0.25, seed: 63, p: [-1.0, -1.32, -0.1], rot: [0, 0, 0.95], glow: 0.6 },
      ].map((c) => ({
        ...c,
        geo: crystalGeometry({ radius: c.r, height: c.h, tip: c.tip, seed: c.seed }),
        mat: makeIce({ color: PALETTE[0], radius: c.r, height: c.h + c.tip, glow: c.glow, opacity: c.op ?? 0.68 }),
      })),
    []
  );
  useEffect(() => () => crystals.forEach((c) => iceMaterials.delete(c.mat)), [crystals]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const g = group.current;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, t * 0.08 + live.pointer.x * 0.5, 2.5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -live.pointer.y * 0.1, 2.5, dt);
    g.position.y = BASE_Y + Math.sin(t * 0.6) * 0.05 + live.pulse * 0.12;

    live.pulse = THREE.MathUtils.damp(live.pulse, 0, 1.8, dt);
    live.flare = THREE.MathUtils.damp(live.flare, 0, 0.7, dt);
    target.set(PALETTE[live.coreIndex]);
    for (const c of crystals) {
      c.mat.uniforms.uColor.value.lerp(target, 1 - Math.exp(-3 * dt));
      c.mat.uniforms.uPulse.value = live.pulse;
    }
    light.current.color.copy(crystals[0].mat.uniforms.uColor.value);
    light.current.intensity = 12 + Math.sin(t * 1.3) * 3 + live.pulse * 40;
  });

  const onClick = (e) => {
    e.stopPropagation();
    live.pulse = 1;
    live.flare = Math.max(live.flare, 0.6);
    live.coreIndex = (live.coreIndex + 1) % PALETTE.length;
    const color = PALETTE[live.coreIndex];
    ripple(0, 0, color);
    burst([0, 0.6, 0], color, 26);
    [0, 2, 4].forEach((n, i) => setTimeout(() => chime(NOTES[n], 0.7), i * 90));
  };

  return (
    <group ref={group} position={[0, BASE_Y, 0]}>
      <group
        onClick={onClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.dataset.cursor = "touch";
        }}
        onPointerOut={() => delete document.body.dataset.cursor}
      >
        {crystals.map((c, i) => (
          <mesh key={i} geometry={c.geo} material={c.mat} position={c.p} rotation={c.rot} renderOrder={2} />
        ))}
      </group>
      <Fragments />
      <pointLight ref={light} intensity={12} distance={7} decay={2} position={[0, 0.2, 0.6]} />
    </group>
  );
}

// Small ice fragments orbiting the cluster on a tilted ring.
function Fragments({ count = 46 }) {
  const ref = useRef();
  const geo = useMemo(() => new THREE.OctahedronGeometry(0.07, 0), []);
  const mat = useMemo(() => makeIce({ radius: 0.07, height: 0.14, glow: 0.4, opacity: 0.85, color: "#bfefff" }), []);
  useEffect(() => () => iceMaterials.delete(mat), [mat]);
  const items = useMemo(() => {
    const rand = mulberry32(19);
    return Array.from({ length: count }, () => ({
      a: rand() * Math.PI * 2,
      r: 1.55 + rand() * 0.9,
      y: (rand() - 0.5) * 0.9,
      s: 0.5 + rand() * 1.3,
      v: 0.12 + rand() * 0.25,
      spin: rand() * 3,
    }));
  }, [count]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const kick = live.pulse;
    items.forEach((it, i) => {
      it.a += dt * it.v * (1 + kick * 6);
      const r = it.r * (1 + kick * 1.4);
      p.set(Math.cos(it.a) * r, it.y + Math.sin(t * 0.7 + it.spin) * 0.15 + Math.cos(it.a) * 0.35, Math.sin(it.a) * r);
      e.set(t * it.v * 3 + it.spin, t * 0.5 + it.spin, 0);
      q.setFromEuler(e);
      sc.setScalar(it.s * (1 - kick * 0.3));
      m.compose(p, q, sc);
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
}
