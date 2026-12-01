import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32 } from "./crystal";
import { makeIce, iceMaterials } from "./ice";
import { live, now, PALETTE } from "../store";

const FLOOR = -1.25;

// --- height field (shared by the snow mesh and anything placed on it) ---
function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise2(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
function fbm2(x, z) {
  let v = 0, amp = 0.5;
  for (let i = 0; i < 5; i++) {
    v += amp * noise2(x, z);
    x *= 2.03; z *= 2.03; amp *= 0.5;
  }
  return v;
}
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// Flat around the camera path and the shard ring, rolling dunes further out.
export function heightAt(x, z) {
  const open = smooth(8, 30, Math.hypot(x * 0.8, (z + 4) * 0.6));
  return FLOOR + fbm2(x * 0.04 + 10, z * 0.04) * 10 * open + open * open * 2 + noise2(x * 0.7, z * 0.7) * 0.06;
}

export default function Terrain() {
  return (
    <group>
      <SnowField />
      <Peaks />
      <IceChunks />
    </group>
  );
}

const snowVertex = /* glsl */ `
  varying vec3 vW;
  varying vec3 vN;
  #include <common>
  #include <fog_pars_vertex>
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 mvPosition = viewMatrix * w;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;
const snowFragment = /* glsl */ `
  uniform float uTime;
  uniform float uNow;
  uniform vec3 uCore;
  uniform float uPulse;
  uniform vec4 uRip[3];
  uniform vec3 uRipCol[3];
  varying vec3 vW;
  varying vec3 vN;
  #include <common>
  #include <fog_pars_fragment>
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec3 n = normalize(vN);
    float moon = max(dot(n, normalize(vec3(-0.35, 0.8, -0.5))), 0.0);
    vec3 col = mix(vec3(0.002, 0.004, 0.008), vec3(0.018, 0.028, 0.045), moon);

    // light spilling from the monolith
    float dm = length(vW.xz);
    col += uCore * (0.05 + uPulse * 0.35) * exp(-dm * 0.6);
    // aurora sky light on the far snow
    col += vec3(0.45, 0.35, 0.95) * 0.012 * smoothstep(-6.0, -45.0, vW.z) * moon;

    // view-dependent glitter
    vec2 cell = floor(vW.xz * 7.0);
    vec2 f = fract(vW.xz * 7.0) - 0.5;
    float r = h2(cell);
    vec3 v = normalize(cameraPosition - vW);
    float tw = step(0.975, r) * smoothstep(0.18, 0.0, length(f))
             * pow(max(sin(uTime * 1.5 + r * 80.0 + dot(v, vec3(9.0, 5.0, 7.0)) * 6.0), 0.0), 6.0);
    col += vec3(0.85, 0.95, 1.0) * tw * 1.2 * smoothstep(28.0, 2.0, length(cameraPosition - vW));

    // shockwaves
    for (int i = 0; i < 3; i++) {
      float age = uNow - uRip[i].w;
      if (age < 0.0 || age > 4.0) continue;
      float rd = length(vW.xz - uRip[i].xz);
      float front = age * 7.0;
      float ring = exp(-pow((rd - front) * 1.8, 2.0)) * exp(-age * 1.1);
      float trail = smoothstep(front, 0.0, rd) * exp(-age * 2.5) * 0.25;
      col += uRipCol[i] * (ring * 0.9 + trail * 0.5);
    }

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

function SnowField() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(240, 240, 220, 220);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -20);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.merge([
          THREE.UniformsLib.fog,
          {
            uTime: { value: 0 },
            uNow: { value: 0 },
            uCore: { value: new THREE.Color(PALETTE[0]) },
            uPulse: { value: 0 },
            uRip: { value: [new THREE.Vector4(0, 0, 0, -99), new THREE.Vector4(0, 0, 0, -99), new THREE.Vector4(0, 0, 0, -99)] },
            uRipCol: { value: [new THREE.Color(), new THREE.Color(), new THREE.Color()] },
          },
        ]),
        vertexShader: snowVertex,
        fragmentShader: snowFragment,
        fog: true,
      }),
    []
  );
  const core = useMemo(() => new THREE.Color(), []);
  useFrame((state, dt) => {
    const u = mat.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uNow.value = now();
    core.set(PALETTE[live.coreIndex]);
    u.uCore.value.lerp(core, 1 - Math.exp(-3 * dt));
    u.uPulse.value = live.pulse;
    for (let i = 0; i < 3; i++) {
      const r = live.ripples[i];
      if (r) {
        u.uRip.value[i].set(r.x, 0, r.z, r.t);
        u.uRipCol.value[i].set(r.color);
      } else u.uRip.value[i].w = -99;
    }
  });
  return <mesh geometry={geo} material={mat} />;
}

// Jagged, snow-capped mountains on the horizon.
function Peaks({ count = 28 }) {
  const ref = useRef();
  const geo = useMemo(() => {
    const rand = mulberry32(31);
    let g = new THREE.ConeGeometry(1, 1, 8, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y > 0.49) continue;
      const k = 1 + (rand() - 0.5) * 0.35;
      p.setXYZ(i, p.getX(i) * k, y + (rand() - 0.5) * 0.06, p.getZ(i) * k);
    }
    g = g.toNonIndexed();
    g.computeVertexNormals();
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const rock = new THREE.Color("#0b121a"), snow = new THREE.Color("#7f93a8"), c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 3) {
      // colour per face so the snow line stays crisp and faceted
      const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3 + 0.5;
      const t = smooth(0.48, 0.62, y + (rand() - 0.5) * 0.12);
      c.copy(rock).lerp(snow, t);
      for (let k = 0; k < 3; k++) c.toArray(colors, (i + k) * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);
  useLayoutEffect(() => {
    const rand = mulberry32(9);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.95 + (i / (count - 1)) * Math.PI * 0.9 + (rand() - 0.5) * 0.1;
      const r = 58 + rand() * 16;
      const h = 9 + rand() * 18;
      const w = 7 + rand() * 9;
      const x = Math.cos(a) * r, z = Math.sin(a) * r - 10;
      q.setFromEuler(new THREE.Euler(0, rand() * 3, 0));
      m.compose(new THREE.Vector3(x, heightAt(x, z) - 1 + h / 2, z), q, new THREE.Vector3(w, h, w));
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial vertexColors roughness={0.85} flatShading />
    </instancedMesh>
  );
}

// Small ice crystals scattered through the snow.
function IceChunks({ count = 60 }) {
  const ref = useRef();
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 0);
    return g;
  }, []);
  const mat = useMemo(() => makeIce({ color: "#9fdcff", tint: "#4d6f87", radius: 1, height: 2, glow: 0.1, opacity: 0.75 }), []);
  useEffect(() => () => iceMaterials.delete(mat), [mat]);
  useLayoutEffect(() => {
    const rand = mulberry32(3);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    let placed = 0, guard = 0;
    while (placed < count && guard++ < 5000) {
      const x = (rand() - 0.5) * 56;
      const z = 8 - rand() * 50;
      if (Math.abs(x) < 8 && z > -17) continue;
      const s = 0.2 + rand() * rand() * 1.3;
      q.setFromEuler(new THREE.Euler(rand() * 3, rand() * 3, rand() * 3));
      m.compose(new THREE.Vector3(x, heightAt(x, z) + s * 0.2, z), q, new THREE.Vector3(s * (1 + rand()), s * (0.6 + rand() * 0.8), s));
      ref.current.setMatrixAt(placed++, m);
    }
    ref.current.count = placed;
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count]);
  return <instancedMesh ref={ref} args={[geo, mat, count]} />;
}
