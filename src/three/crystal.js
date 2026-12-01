import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// A hexagonal ice crystal: a slightly tapered prism capped with a pyramid,
// with a little random jitter on the vertices so no two look identical.
export function crystalGeometry({ radius = 0.5, height = 2, tip = 0.6, seed = 1, sides = 6 } = {}) {
  const rand = mulberry32(seed);
  const body = new THREE.CylinderGeometry(radius * 0.86, radius, height, sides, 1, true);
  body.translate(0, height / 2, 0);
  const cap = new THREE.ConeGeometry(radius * 0.86, tip, sides, 1, true);
  cap.translate(0, height + tip / 2, 0);
  const base = new THREE.CircleGeometry(radius, sides);
  base.rotateX(Math.PI / 2);
  base.rotateY(Math.PI / sides);

  const geo = mergeGeometries([body.toNonIndexed(), cap.toNonIndexed(), base.toNonIndexed()]);
  const pos = geo.attributes.position;
  const jitter = new Map();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    if (!jitter.has(key)) jitter.set(key, [(rand() - 0.5) * radius * 0.18, (rand() - 0.5) * radius * 0.12, (rand() - 0.5) * radius * 0.18]);
    const [jx, jy, jz] = jitter.get(key);
    pos.setXYZ(i, pos.getX(i) + jx, pos.getY(i) + jy, pos.getZ(i) + jz);
  }
  geo.computeVertexNormals(); // non-indexed => faceted, which is what ice should look like
  geo.translate(0, -(height + tip) / 2, 0);
  return geo;
}

export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
