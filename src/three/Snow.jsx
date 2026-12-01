import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { live } from "../store";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uBox;
  uniform vec3 uOrigin;
  uniform vec3 uPointer;
  uniform float uWind;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    // uTime here is "distance fallen", so speeding up never makes flakes jump
    p.y = mod(p.y - uTime * (0.18 + aSeed * 0.35), uBox.y);
    p.x = mod(p.x + uWind * (0.6 + aSeed), uBox.x);
    p.x += sin(uTime * 0.35 + aSeed * 20.0) * 0.35;
    p.z += cos(uTime * 0.27 + aSeed * 13.0) * 0.35;
    vec3 world = uOrigin + p - vec3(uBox.x * 0.5, 0.0, uBox.z * 0.5);
    // swirl away from the pointer
    vec3 away = world - uPointer;
    float dist = length(away);
    float push = smoothstep(1.8, 0.0, dist);
    world += normalize(away + vec3(0.0001)) * push * 1.1;
    world.y += push * 0.4;
    vec4 mv = modelViewMatrix * vec4(world, 1.0);
    float depth = -mv.z;
    gl_PointSize = uSize * (0.4 + aSeed) * uPixelRatio / max(depth, 0.1);
    gl_Position = projectionMatrix * mv;
    vAlpha = smoothstep(38.0, 6.0, depth) * smoothstep(0.3, 1.6, depth) * (0.35 + aSeed * 0.65);
  }
`;
const fragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vec3(0.92, 0.96, 1.0), a * a * vAlpha);
  }
`;

export default function Snow({ count = 2600, reduced = false }) {
  const mat = useRef();
  const boost = useRef(0);
  const dpr = useThree((s) => s.viewport.dpr);
  const box = [44, 16, 56];
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = Math.random() * box[0];
      pos[i * 3 + 1] = Math.random() * box[1];
      pos[i * 3 + 2] = Math.random() * box[2];
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 26 },
      uPixelRatio: { value: dpr },
      uBox: { value: new THREE.Vector3(...box) },
      uOrigin: { value: new THREE.Vector3(0, -1.2, -14) },
      uPointer: { value: new THREE.Vector3(0, -50, 0) },
      uWind: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  useFrame((_, dt) => {
    const u = mat.current.uniforms;
    boost.current = THREE.MathUtils.damp(boost.current, live.snowBoost, 1.5, dt);
    if (!reduced) {
      u.uTime.value += dt * (1 + boost.current * 4);
      u.uWind.value += dt * boost.current * 6;
    }
    u.uSize.value = 26 + boost.current * 14;
    u.uPointer.value.set(...live.pointerWorld);
    u.uPixelRatio.value = dpr;
  });
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
