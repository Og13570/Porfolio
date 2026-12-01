import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mulberry32 } from "./crystal";

// A dark, glassy ice floor, scattered ice boulders and a distant mountain line.
export default function Terrain() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, -20]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0a1219" roughness={0.55} metalness={0.35} envMapIntensity={0.15} />
      </mesh>
      <Boulders />
      <Peaks />
    </group>
  );
}

function Boulders({ count = 55 }) {
  const ref = useRef();
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  useLayoutEffect(() => {
    const rand = mulberry32(3);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    let placed = 0;
    while (placed < count) {
      const x = (rand() - 0.5) * 50;
      const z = 8 - rand() * 46;
      // keep the camera path and the shard ring clear
      if (Math.abs(x) < 8 && z > -17) continue;
      const s = 0.25 + rand() * rand() * 1.6;
      e.set(rand() * 3, rand() * 3, rand() * 3);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(x, -1.25 + s * 0.25, z), q, new THREE.Vector3(s * (1 + rand()), s * 0.6, s));
      ref.current.setMatrixAt(placed++, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color="#26394a" roughness={0.3} metalness={0.2} envMapIntensity={0.6} flatShading />
    </instancedMesh>
  );
}

function Peaks({ count = 26 }) {
  const ref = useRef();
  const geo = useMemo(() => new THREE.ConeGeometry(1, 1, 5, 1), []);
  useLayoutEffect(() => {
    const rand = mulberry32(9);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.95 + (i / (count - 1)) * Math.PI * 0.9 + (rand() - 0.5) * 0.1;
      const r = 52 + rand() * 14;
      const h = 6 + rand() * 14;
      const w = 6 + rand() * 9;
      q.setFromEuler(new THREE.Euler(0, rand() * 3, 0));
      m.compose(new THREE.Vector3(Math.cos(a) * r, -1.25 + h / 2, Math.sin(a) * r - 10), q, new THREE.Vector3(w, h, w));
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color="#121c26" roughness={0.9} flatShading />
    </instancedMesh>
  );
}
