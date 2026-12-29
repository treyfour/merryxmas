import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { card, solid } from "./paper";
import { paint } from "./shapes";

/** A line on the ground: x for each distance `s` along it (world z = -s). */
export type Track = (s: number) => number;

/** A flat strip of card laid along a track. `dash` leaves gaps, for a centre line. */
export function ribbon(at: Track, from: number, to: number, half: number, y: number, color: string, o: { off?: number; dash?: boolean } = {}) {
  const pos: number[] = [];
  const S = 0.75;
  const edge = (s: number, off: number) => {
    const h = Math.atan2(-(at(s + 0.4) - at(s - 0.4)), 0.8);
    return [at(s) + Math.cos(h) * off, y, -s - Math.sin(h) * off];
  };
  const mid = o.off ?? 0;
  for (let s = from, i = 0; s < to; s += S, i++) {
    if (o.dash && i % 4 > 1) continue;
    const e = Math.min(to, s + S);
    const a = edge(s, mid - half), b = edge(s, mid + half), c = edge(e, mid - half), d = edge(e, mid + half);
    pos.push(...a, ...b, ...c, ...b, ...d, ...c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, card(color));
  m.receiveShadow = true;
  return m;
}

/** A road like the one up the coast. */
export function road(at: Track, from: number, to: number) {
  const g = new THREE.Group();
  g.add(ribbon(at, from, to, 1.55, 0.05, "#f6ecd6"), ribbon(at, from, to, 1.3, 0.08, "#56616f"), ribbon(at, from, to, 0.05, 0.11, "#f3c14f", { dash: true }));
  return g;
}

export const heading = (at: Track, s: number) => Math.atan2(-(at(s + 0.6) - at(s - 0.6)), 1.2);

/** Many copies of one shape. Each spot is x, s, size, turn. */
export function scatter(geo: THREE.BufferGeometry, spots: [x: number, s: number, size: number, turn: number][], y = 0) {
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), Math.max(1, spots.length));
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  spots.forEach(([x, s, k, a], i) => m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, y, -s), q.setFromAxisAngle(up, a), new THREE.Vector3(k, k, k))));
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Merge painted pieces into one mesh. */
export const pieces = (parts: THREE.BufferGeometry[]) => solid(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));

export const post = (r: number, h: number, x: number, y: number, z: number, color: string, sides = 8) =>
  paint(new THREE.CylinderGeometry(r, r, h, sides).translate(x, y + h / 2, z), color);
export const blob = (r: number, x: number, y: number, z: number, color: string, sy = 0.8, detail = 1) =>
  paint(new THREE.IcosahedronGeometry(r, detail).scale(1, sy, 1).translate(x, y, z), color);
