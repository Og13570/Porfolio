import * as THREE from "three";

export const NOISE = /* glsl */ `
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float vnoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
`;

const vertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;
  varying vec3 vObjCam;
  #include <common>
  #include <fog_pars_vertex>
  void main() {
    mat4 m = modelMatrix;
    #ifdef USE_INSTANCING
      m = modelMatrix * instanceMatrix;
    #endif
    vec4 w = m * vec4(position, 1.0);
    vP = position;
    vN = normalize(mat3(m) * normal);
    vV = normalize(cameraPosition - w.xyz);
    vObjCam = (inverse(m) * vec4(cameraPosition, 1.0)).xyz;
    vec4 mvPosition = viewMatrix * w;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const fragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uTint;
  uniform float uRadius;
  uniform float uHeight;
  uniform float uGlow;
  uniform float uOpacity;
  uniform float uPulse;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;
  varying vec3 vObjCam;
  #include <common>
  #include <fog_pars_fragment>
  ${NOISE}
  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(vV);
    float ndv = clamp(dot(n, v), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 3.0);
    float h = clamp(vP.y / uHeight + 0.5, 0.0, 1.0);

    // Where does this view ray pass closest to the crystal's axis?
    // That distance gives one clean filament of light inside the ice.
    vec3 d = normalize(vP - vObjCam);
    vec2 q = vP.xz;
    vec2 e = d.xz;
    float el = length(e);
    float dist = el > 1e-3 ? abs(q.x * e.y - q.y * e.x) / el : length(q);
    float core = exp(-pow(dist / (uRadius * 0.3), 2.0)) * smoothstep(0.02, 0.3, h) * smoothstep(1.0, 0.72, h);
    float breathe = 0.8 + 0.2 * sin(uTime * 1.4 + vP.y * 1.7);

    // drifting internal fractures
    float nz = vnoise(vP * (1.5 / uRadius) + vec3(0.0, uTime * 0.04, 0.0));
    float fracture = 1.0 - smoothstep(0.0, 0.03, abs(nz - 0.5));

    // two moonlight glints on the facets
    vec3 r = reflect(-v, n);
    float spec = pow(max(dot(r, normalize(vec3(0.5, 0.8, 0.4))), 0.0), 48.0)
               + 0.6 * pow(max(dot(r, normalize(vec3(-0.7, 0.35, -0.3))), 0.0), 24.0);

    vec3 col = mix(uTint * 0.03, uTint * 0.16, h);
    col += uColor * core * uGlow * breathe * (1.0 + uPulse * 2.5);
    col += mix(uTint, uColor, 0.6) * fracture * (0.12 + uGlow * 0.06);
    col += vec3(0.6, 0.8, 1.0) * fres * 0.55;
    col += spec * 0.9;
    col += uColor * uPulse * 0.2;

    float a = clamp(uOpacity + fres * 0.35 + core * uGlow * 0.5 + spec, 0.0, 1.0);
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

// All ice materials share one clock; <IceClock/> advances it.
export const iceMaterials = new Set();

export function makeIce({
  color = "#4FE8FF",
  tint = "#86b9d6",
  radius = 0.5,
  height = 2,
  glow = 1,
  opacity = 0.7,
} = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uTint: { value: new THREE.Color(tint) },
        uRadius: { value: radius },
        uHeight: { value: height },
        uGlow: { value: glow },
        uOpacity: { value: opacity },
        uPulse: { value: 0 },
      },
    ]),
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    fog: true,
  });
  iceMaterials.add(m);
  return m;
}
