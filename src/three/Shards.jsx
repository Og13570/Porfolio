import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { crystalGeometry } from "./crystal";
import { getState, live, setState, useStore } from "../store";

export const RING_RADIUS = 3.4;

// Every project is a crystal shard with a glowing core in the project's colour.
// The ring turns as you scroll the work section, bringing each one to the front.
export default function Shards({ projects, center }) {
  const ring = useRef();
  const n = projects.length;
  const step = (Math.PI * 2) / Math.max(n, 1);

  useFrame((_, dt) => {
    // an open project panel turns its shard to the front
    const open = getState().openProject;
    const focus = open ?? live.workProgress * (n - 1);
    ring.current.rotation.y = THREE.MathUtils.damp(ring.current.rotation.y, -focus * step, 4, dt);
  });

  return (
    <group position={center}>
      <group ref={ring}>
        {projects.map((p, i) => (
          <Shard key={p.id} project={p} index={i} angle={i * step} />
        ))}
      </group>
      <RingDust />
    </group>
  );
}

function Shard({ project, index, angle }) {
  const ref = useRef();
  const coreMat = useRef();
  const hovered = useStore((s) => s.hoveredProject === index);
  const focused = useStore((s) => s.focusedProject === index);
  const geo = useMemo(
    () => crystalGeometry({ radius: 0.34, height: 1.25, tip: 0.5, seed: 100 + index * 17 }),
    [index]
  );
  const color = useMemo(() => new THREE.Color(project.color), [project.color]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime + index * 1.7;
    const lit = hovered ? 1 : focused ? 0.65 : 0.25;
    const s = hovered ? 1.15 : focused ? 1.05 : 0.9;
    const m = ref.current;
    m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, s, 6, dt));
    m.position.y = Math.sin(t * 0.8) * 0.12;
    m.rotation.y += dt * (hovered ? 0.9 : 0.25);
    m.rotation.z = Math.sin(t * 0.5) * 0.12;
    coreMat.current.emissiveIntensity = THREE.MathUtils.damp(coreMat.current.emissiveIntensity, 1.5 + lit * 5, 5, dt);
  });

  const x = Math.sin(angle) * RING_RADIUS;
  const z = Math.cos(angle) * RING_RADIUS;

  return (
    <group position={[x, 0, z]}>
      <group
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation();
          setState({ hoveredProject: index });
          document.body.dataset.cursor = "open";
        }}
        onPointerOut={() => {
          setState((s) => (s.hoveredProject === index ? { hoveredProject: null } : {}));
          delete document.body.dataset.cursor;
        }}
        onClick={(e) => {
          e.stopPropagation();
          setState({ openProject: index });
        }}
      >
        {/* glowing filament first, then the frosted shell drawn over it */}
        <mesh scale={[0.07, 0.55, 0.07]} renderOrder={0}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial ref={coreMat} color={color} emissive={color} emissiveIntensity={2} toneMapped={false} />
        </mesh>
        <mesh geometry={geo} renderOrder={1}>
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.06}
            transparent
            opacity={0.32}
            roughness={0.12}
            metalness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMapIntensity={2.2}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      <pointLight color={color} intensity={hovered ? 6 : focused ? 3 : 1} distance={2.5} decay={2} />
    </group>
  );
}

function RingDust() {
  const geo = useMemo(() => {
    const count = 400;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = RING_RADIUS + (Math.random() - 0.5) * 0.9;
      arr[i * 3] = Math.sin(a) * r;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 0.5 - 0.6;
      arr[i * 3 + 2] = Math.cos(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  const ref = useRef();
  useFrame((_, dt) => (ref.current.rotation.y += dt * 0.03));
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.025} color="#bfefff" transparent opacity={0.6} depthWrite={false} />
    </points>
  );
}
