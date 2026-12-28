import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seeded, solid } from "./paper";
import { paint } from "./shapes";

type Pt = [number, number];
const SHEET = 0.8;

/** Cut a polygon along x = at, keeping one side. */
function slice(pts: Pt[], at: number, keep: 1 | -1): Pt[] {
  const out: Pt[] = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    const inA = (a[0] - at) * keep >= 0;
    const inB = (b[0] - at) * keep >= 0;
    if (inA) out.push(a);
    if (inA !== inB) {
      const t = (at - a[0]) / (b[0] - a[0]);
      out.push([at, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
}

/**
 * A rock stacked from sheets of card like the land, `w` by `d` and `sheets`
 * high. `hole` bores a tunnel right through the lower sheets, front to back.
 */
export function makeRock(o: { w: number; d: number; sheets: number; seed: number; from?: number; taper?: number; hole?: { x: number; half: number; sheets: number }; colors: string[]; top?: string[] }) {
  const rnd = seeded(o.seed);
  const bumps = Array.from({ length: 5 }, (_, i) => [2 + i * 2, rnd() * 6.28, 0.1 / (1 + i * 0.6)]);
  const from = o.from ?? -1;
  const parts: THREE.BufferGeometry[] = [];
  for (let l = from; l < o.sheets; l++) {
    const up = Math.max(0, l) / o.sheets;
    const size = 1 - (o.taper ?? 0.28) * Math.pow(up, 1.6) + (rnd() - 0.5) * 0.03;
    const slide = (rnd() - 0.5) * 0.25;
    let shapes: Pt[][] = [Array.from({ length: 44 }, (_, i) => {
      const a = (i / 44) * Math.PI * 2;
      // Squarish, so it reads as a headland and not an egg
      const sq = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 3) + Math.pow(Math.abs(Math.sin(a)), 3), 1 / 3);
      const r = sq * size * (1 + bumps.reduce((s, [f, ph, amp]) => s + Math.sin(a * f + ph + l * 0.12) * amp, 0));
      return [Math.cos(a) * r * o.w * 0.5 + slide, Math.sin(a) * r * o.d * 0.5] as Pt;
    })];
    if (o.hole && l < o.hole.sheets) {
      const half = o.hole.half * Math.sqrt(1 - Math.pow(Math.max(0, l) / o.hole.sheets, 2));
      shapes = [slice(shapes[0], o.hole.x - half, -1), slice(shapes[0], o.hole.x + half, 1)];
    }
    const mossy = o.top && l >= o.sheets - o.top.length;
    const color = mossy ? o.top![l - (o.sheets - o.top!.length)] : o.colors[(l + 8) % o.colors.length];
    for (const pts of shapes) {
      const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
      parts.push(paint(new THREE.ExtrudeGeometry(s, { depth: SHEET, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, l * SHEET, 0), color));
    }
  }
  return solid(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
}
