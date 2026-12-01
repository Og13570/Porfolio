import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { live } from "../store";

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform float uFlare;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.035;
    float curtain = fbm(vec2(uv.x * 2.2 + t, t * 0.7));
    float base = 0.18 + curtain * 0.45;
    float band = smoothstep(base - 0.02, base + 0.12, uv.y) * smoothstep(base + 0.75, base + 0.15, uv.y);
    float rays = 0.55 + 0.45 * sin(uv.x * 140.0 + fbm(uv * vec2(3.0, 1.0) + t) * 14.0);
    float body = fbm(vec2(uv.x * 5.0 - t * 2.0, uv.y * 1.5 + t));
    vec3 col = mix(uA, uB, smoothstep(base + 0.05, base + 0.55, uv.y));
    float a = band * rays * smoothstep(0.25 - uFlare * 0.2, 0.75, body) * (0.85 + uFlare * 1.6);
    a *= smoothstep(0.0, 0.2, uv.x) * smoothstep(1.0, 0.8, uv.x);
    gl_FragColor = vec4(col * a, a);
  }
`;

export default function Aurora({ reduced }) {
  const mat = useRef();
  const uniforms = useMemo(
    () => ({
      uTime: { value: 12 },
      uA: { value: new THREE.Color("#4FE8FF") },
      uB: { value: new THREE.Color("#8C6CFF") },
      uFlare: { value: 0 },
    }),
    []
  );
  useFrame((_, dt) => {
    if (!reduced) mat.current.uniforms.uTime.value += dt * (1 + live.flare * 3);
    mat.current.uniforms.uFlare.value = live.flare;
  });
  return (
    <mesh position={[0, 16, -58]} rotation={[0.12, 0, 0]}>
      <planeGeometry args={[150, 42]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        fog={false}
      />
    </mesh>
  );
}
