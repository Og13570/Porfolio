import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { crystalGeometry } from "./crystal";
import { makeIce, iceMaterials } from "./ice";
import { getState, live, setState, useStore, burst } from "../store";
import { chime, NOTES } from "../audio";

export const RING_RADIUS = 3.4;

// Every project is an ice shard with a light in the project's colour.
// The ring turns as you scroll the work section, bringing each one to the front.
export default function Shards({ projects, center }) {
  const ring = useRef();
  const n = projects.length;
  const step = (Math.PI * 2) / Math.max(n, 1);

  useFrame((_, dt) => {
    const open = getState().openProject;
    const focus = open ?? live.workProgress * (n - 1);
    ring.current.rotation.y = THREE.MathUtils.damp(ring.current.rotation.y, -focus * step, 4, dt);
  });

  return (
    <group position={center}>
      <group ref={ring}>
        {projects.map((p, i) => (
          <Shard key={p.id} project={p} index={i} angle={i * step} center={center} />
        ))}
      </group>
      <RingDust />
    </group>
  );
}

function Shard({ project, index, angle }) {
  const ref = useRef();
  const hovered = useStore((s) => s.hoveredProject === index);
  const focused = useStore((s) => s.focusedProject === index);
  const geo = useMemo(
    () => crystalGeometry({ radius: 0.36, height: 1.3, tip: 0.52, seed: 100 + index * 17 }),
    [index]
  );
  const mat = useMemo(
    () => makeIce({ color: project.color, tint: "#7fa9c4", radius: 0.36, height: 1.82, glow: 1, opacity: 0.55 }),
    [project.color]
  );
  useEffect(() => () => iceMaterials.delete(mat), [mat]);
  const color = useMemo(() => new THREE.Color(project.color), [project.color]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime + index * 1.7;
    const s = hovered ? 1.18 : focused ? 1.06 : 0.92;
    const m = ref.current;
    m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, s, 6, dt));
    m.position.y = THREE.MathUtils.damp(m.position.y, (hovered ? 0.25 : 0) + Math.sin(t * 0.8) * 0.12, 5, dt);
    m.rotation.y += dt * (hovered ? 1.1 : 0.25);
    m.rotation.z = Math.sin(t * 0.5) * 0.1;
    const u = mat.uniforms;
    u.uGlow.value = THREE.MathUtils.damp(u.uGlow.value, hovered ? 2.6 : focused ? 1.6 : 0.8, 5, dt);
    u.uPulse.value = THREE.MathUtils.damp(u.uPulse.value, 0, 3, dt);
  });

  const x = Math.sin(angle) * 3.4;
  const z = Math.cos(angle) * 3.4;

  return (
    <group position={[x, 0, z]}>
      <group
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation();
          setState({ hoveredProject: index });
          document.body.dataset.cursor = "open";
          chime(NOTES[index % NOTES.length], 0.5);
        }}
        onPointerOut={() => {
          setState((s) => (s.hoveredProject === index ? { hoveredProject: null } : {}));
          delete document.body.dataset.cursor;
        }}
        onClick={(e) => {
          e.stopPropagation();
          mat.uniforms.uPulse.value = 1;
          const w = e.object.getWorldPosition(new THREE.Vector3());
          burst([w.x, w.y, w.z], project.color, 14);
          setState({ openProject: index });
        }}
      >
        <mesh geometry={geo} material={mat} renderOrder={2} />
        {hovered && (
          <Html position={[0, 1.35, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
            <div className="shard-label" style={{ "--c": project.color }}>
              <strong>{project.title}</strong>
              <span>{project.subtitle}</span>
            </div>
          </Html>
        )}
      </group>
      <pointLight color={color} intensity={hovered ? 6 : focused ? 3 : 1} distance={2.6} decay={2} />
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
