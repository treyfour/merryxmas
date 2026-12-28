import * as THREE from "three";
import { C, art, card, seeded, sheetMaterial, solid, type Draw } from "./paper";
import { pieces } from "./path";
import { paint } from "./shapes";

/** Bits of stage carpentry shared by the sets away from the coast. */

/** A hill stacked from contour sheets, like the land on the coast. */
export function mound(r: number, d: number, sheets: number, seed: number, colors: string[]) {
  const rnd = seeded(seed);
  const ph = [rnd() * 6, rnd() * 6];
  const parts: THREE.BufferGeometry[] = [];
  for (let l = 0; l < sheets; l++) {
    const k = Math.sqrt(1 - Math.pow(l / sheets, 1.5));
    const s = new THREE.Shape(Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2;
      const j = k * (1 + Math.sin(a * 2 + ph[0]) * 0.09 + Math.sin(a * 3 + ph[1] + l * 0.2) * 0.06);
      return new THREE.Vector2(Math.cos(a) * r * j, Math.sin(a) * d * j);
    }));
    parts.push(paint(new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, l * 0.8, 0), colors[l % colors.length]));
  }
  return pieces(parts);
}

/** The front of a building that falls open towards us, like a page. 0 is shut, 1 is flat on the ground. */
export function dropFront(w: number, h: number, draw: Draw, res = 80) {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0.06), sheetMaterial(art(w, h, draw, { res, rim: 0, ground: C.white })));
  face.castShadow = face.receiveShadow = true;
  g.add(face, solid(new THREE.BoxGeometry(w, h, 0.08).translate(0, h / 2, 0), card("#f3e7cd")));
  return { group: g, open: (k: number) => { g.rotation.x = k * 1.565; } };
}

/** A printed panel: a wall, a rug, a sign. Its bottom edge sits at the origin. */
export function panel(w: number, h: number, draw: Draw, o: { res?: number; ground?: string; glow?: number } = {}) {
  const mat = sheetMaterial(art(w, h, draw, { res: o.res ?? 70, rim: 0, ground: o.ground ?? C.white }));
  if (o.glow) {
    mat.emissive.set("#ffffff");
    mat.emissiveMap = mat.map;
    mat.emissiveIntensity = o.glow;
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), mat);
  m.receiveShadow = true;
  return m;
}

/** A sheet lying on the floor. */
export function rug(w: number, d: number, draw: Draw, ground: string, res = 60) {
  const m = panel(w, d, draw, { res, ground });
  m.geometry.translate(0, -d / 2, 0).rotateX(-Math.PI / 2);
  return m;
}

export const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0): T => {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  return o;
};

/** Flat ground, cut fine enough to follow the curve of the world. */
export function flat(w: number, d: number, color: string) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, Math.ceil(w / 7), Math.ceil(d / 7)).rotateX(-Math.PI / 2), card(color));
  m.receiveShadow = true;
  return m;
}

/** Smaller table, with a cloth or bare. */
export function table(w: number, d: number, h: number, top: string, leg: string) {
  const g = new THREE.Group();
  g.add(solid(new THREE.BoxGeometry(w, 0.1, d), card(top), 0, h, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(solid(new THREE.BoxGeometry(0.1, h, 0.1), card(leg), x * (w / 2 - 0.12), h / 2, z * (d / 2 - 0.12)));
  return g;
}
