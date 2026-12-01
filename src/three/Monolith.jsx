import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { crystalGeometry } from "./crystal";
import { live } from "../store";

// The centrepiece: a cluster of refracting ice crystals that turns toward the pointer.
export default function Monolith() {
  const group = useRef();
  const core = useRef();
  const main = useMemo(() => crystalGeometry({ radius: 0.62, height: 2.6, tip: 0.9, seed: 7 }), []);
  const satellites = useMemo(
    () => [
      { geo: crystalGeometry({ radius: 0.3, height: 1.2, tip: 0.45, seed: 11 }), p: [0.78, -0.85, 0.2], r: [0, 0.4, -0.5] },
      { geo: crystalGeometry({ radius: 0.24, height: 0.9, tip: 0.35, seed: 23 }), p: [-0.7, -1.0, 0.35], r: [0.2, 0, 0.55] },
      { geo: crystalGeometry({ radius: 0.36, height: 1.5, tip: 0.5, seed: 5 }), p: [-0.45, -0.8, -0.55], r: [-0.35, 0.8, 0.3] },
      { geo: crystalGeometry({ radius: 0.18, height: 0.7, tip: 0.3, seed: 41 }), p: [0.4, -1.15, 0.65], r: [0.6, 0, -0.2] },
    ],
    []
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const g = group.current;
    const targetY = t * 0.08 + live.pointer.x * 0.5;
    const targetX = -live.pointer.y * 0.12;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 2.5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 2.5, dt);
    g.position.y = 0.55 + Math.sin(t * 0.6) * 0.06;
    if (core.current) core.current.intensity = 14 + Math.sin(t * 1.3) * 3;
  });

  return (
    <group ref={group} position={[0, 0.55, 0]}>
      <mesh geometry={main}>
        {/* frosted ice: diffuses the light inside into a soft glow */}
        <IceMaterial roughness={0.3} thickness={1.6} attenuationDistance={3} clearcoatRoughness={0.02} />
      </mesh>
      {/* the light frozen inside — same language as the project shards */}
      <mesh scale={[0.12, 1.05, 0.12]} position={[0, 0.15, 0]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#4FE8FF" emissive="#4FE8FF" emissiveIntensity={3.5} toneMapped={false} />
      </mesh>
      {satellites.map((s, i) => (
        <mesh key={i} geometry={s.geo} position={s.p} rotation={s.r}>
          <IceMaterial />
        </mesh>
      ))}
      <pointLight ref={core} color="#4FE8FF" intensity={14} distance={6} decay={2} position={[0, 0.1, 0]} />
    </group>
  );
}

export function IceMaterial(props) {
  return (
    <meshPhysicalMaterial
      color="#dff3ff"
      transmission={1}
      thickness={0.8}
      ior={1.31}
      roughness={0.08}
      metalness={0}
      clearcoat={1}
      clearcoatRoughness={0.1}
      attenuationColor="#8fd6ff"
      attenuationDistance={1.6}
      envMapIntensity={1.4}
      {...props}
    />
  );
}
