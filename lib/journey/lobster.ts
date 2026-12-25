import * as THREE from "three";
import { C, art, seeded, sheetMaterial, type Pen } from "./paper";

/**
 * The lobster from the front of the card, drawn like an old ink engraving:
 * solid black shapes with the light picked out in white dots and lines.
 * It climbs off the cover and hitches a ride on the roof of the car.
 */
const INK = "#15161a";

/** Scatter white flecks inside an ellipse, denser towards the lit side. */
function stipple(p: Pen, seed: number, x: number, y: number, rx: number, ry: number, count: number, size: number, rot = 0) {
  const rnd = seeded(seed);
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd());
    const u = Math.cos(a) * d * rx;
    const v = Math.sin(a) * d * ry;
    // Keep the right-hand edge in shadow
    if (u / rx > 0.45 && rnd() < 0.8) continue;
    const s = size * (0.45 + rnd() * 0.9);
    p.disc(C.white, x + u * cos - v * sin, y + u * sin + v * cos, s, s * 0.75, 0);
  }
}

/** Body without the big claws. Head up, about 4.4 tall, feet of the tail at y = 0. */
function body(p: Pen) {
  // Feelers sweep out and back down
  for (const s of [-1, 1]) {
    p.line(INK, Array.from({ length: 22 }, (_, i) => {
      const t = i / 21;
      return [s * (0.1 + Math.sin(t * 2.2) * 1.12), 3.62 + Math.sin(t * Math.PI) * 0.36 - t * t * 2.2] as [number, number];
    }), 0.032, 0);
    // Short whiskers
    p.line(INK, [[s * 0.05, 3.6], [s * 0.1, 3.86], [s * 0.06, 4.02]], 0.028, 0);
    p.line(INK, [[s * 0.09, 3.58], [s * 0.2, 3.76], [s * 0.2, 3.92]], 0.022, 0);
    // Walking legs, the first two with little pincers
    [2.98, 2.72, 2.46, 2.2].forEach((y, i) => {
      const reach = [1.18, 1.26, 1.2, 1.04][i];
      const lift = [0.52, 0.22, -0.06, -0.36][i];
      const knee: [number, number] = [s * (0.35 + reach * 0.36), y + lift * 0.25 + 0.05];
      const ankle: [number, number] = [s * (0.3 + reach * 0.68), y + lift * 0.75 + 0.05];
      const tip: [number, number] = [s * (0.3 + reach * 0.82), y + lift * 1.3];
      p.line(INK, [[s * 0.3, y - 0.05], knee], 0.105, 0);
      p.line(INK, [knee, ankle], 0.08, 0);
      p.line(INK, [ankle, tip], 0.045, 0);
      if (i < 2) p.line(INK, [ankle, [tip[0] + s * 0.05, tip[1] - 0.12]], 0.035, 0);
      stipple(p, 40 + i + s, (s * 0.3 + knee[0]) / 2, (y + knee[1]) / 2, 0.16, 0.025, 14, 0.014, s * lift * 0.4);
      stipple(p, 60 + i + s, (ankle[0] + knee[0]) / 2, (ankle[1] + knee[1]) / 2, 0.14, 0.02, 12, 0.012, s * lift);
    });
  }
  // Tail fan
  for (const [x, r] of [[-0.42, 0.75], [0.42, -0.75], [-0.24, 0.36], [0.24, -0.36], [0, 0]] as const) {
    const cx = x;
    const cy = 0.24 + Math.abs(x) * 0.12;
    p.c.save();
    p.c.translate(cx, cy);
    p.c.rotate(-r);
    p.disc(C.white, 0, 0, 0.2, 0.31, 0);
    p.disc(INK, 0, 0, 0.18, 0.29, 0);
    for (let i = -3; i <= 3; i++) p.line(C.white, [[i * 0.028, 0.06], [i * 0.042, -0.2 + Math.abs(i) * 0.02]], 0.012, 0);
    p.c.restore();
  }
  // Tail segments, overlapping like roof tiles
  for (let i = 0; i < 7; i++) {
    const y = 0.52 + i * 0.205;
    const w = 0.26 + i * 0.026;
    p.disc(C.white, 0, y, w + 0.05, 0.17, 0);
    p.disc(INK, 0, y, w + 0.035, 0.155, 0);
    for (let j = -5; j <= 4; j++) {
      const x = (j / 6) * w;
      p.line(C.white, [[x, y + 0.03], [x * 1.04, y - 0.09 + Math.abs(j) * 0.006]], 0.013, 0);
    }
    p.line(C.white, [[-w * 0.8, y + 0.075], [w * 0.5, y + 0.075]], 0.014, 0);
  }
  // Shell
  p.poly(INK, [
    [-0.36, 1.95], [-0.43, 2.4], [-0.41, 2.85], [-0.3, 3.25], [-0.14, 3.52], [0, 3.74], [0.14, 3.52], [0.3, 3.25],
    [0.41, 2.85], [0.43, 2.4], [0.36, 1.95], [0, 1.86],
  ], 0);
  stipple(p, 3, -0.04, 2.3, 0.33, 0.3, 210, 0.02);
  stipple(p, 4, -0.03, 2.95, 0.27, 0.34, 190, 0.02);
  p.line(C.white, [[-0.38, 2.6], [-0.15, 2.5], [0.15, 2.5], [0.38, 2.6]], 0.025, 0);
  p.line(INK, [[0, 1.95], [0, 3.6]], 0.03, 0);
  for (let i = 0; i < 9; i++) {
    p.line(C.white, [[0.24 + i * 0.012, 2.05 + i * 0.05], [0.36, 2.09 + i * 0.05]], 0.01, 0);
  }
  // Eyes
  for (const s of [-1, 1]) {
    p.disc(INK, s * 0.19, 3.55, 0.075, undefined, 0);
    p.disc(C.white, s * 0.19 - 0.02, 3.575, 0.024, undefined, 0);
  }
}

/** One big claw and its arm, hinged at the shoulder (0, 0), for the right side. */
function claw(p: Pen) {
  p.line(INK, [[0, 0.04], [0.3, 0.2]], 0.17, 0);
  p.line(INK, [[0.3, 0.2], [0.42, 0.62]], 0.24, 0);
  stipple(p, 11, 0.36, 0.42, 0.075, 0.2, 60, 0.016, -0.25);
  // Fixed finger and palm
  p.c.beginPath();
  p.c.moveTo(0.33, 0.66);
  p.c.bezierCurveTo(0.12, 1.0, 0.0, 1.35, 0.06, 1.72);
  p.c.bezierCurveTo(0.09, 1.92, 0.17, 2.02, 0.23, 1.98);
  p.c.bezierCurveTo(0.3, 1.9, 0.24, 1.66, 0.35, 1.42);
  p.c.lineTo(0.42, 1.4);
  p.c.bezierCurveTo(0.42, 1.65, 0.44, 1.98, 0.6, 2.06);
  p.c.bezierCurveTo(0.8, 1.95, 0.86, 1.45, 0.72, 1.08);
  p.c.bezierCurveTo(0.68, 0.9, 0.6, 0.76, 0.52, 0.66);
  p.c.closePath();
  p.c.fillStyle = INK;
  p.c.fill();
  // Teeth
  for (let i = 0; i < 5; i++) {
    p.disc(INK, 0.265 + i * 0.012, 1.85 - i * 0.09, 0.03, undefined, 0);
    p.disc(INK, 0.45 - i * 0.004, 1.85 - i * 0.09, 0.03, undefined, 0);
  }
  stipple(p, 12, 0.4, 1.05, 0.22, 0.34, 190, 0.02, -0.1);
  stipple(p, 13, 0.62, 1.62, 0.1, 0.32, 95, 0.018, -0.05);
  stipple(p, 14, 0.14, 1.6, 0.055, 0.27, 50, 0.015, 0.05);
}

const SIZE = { body: [3.4, 4.4], claw: [2.2, 2.4] } as const;
let bodyTex: THREE.Texture | null = null;
let clawTex: THREE.Texture | null = null;

/** The lobster as three jointed pieces of card, so its claws can wave. */
export function makeLobster(o: { rim?: boolean; hat?: boolean } = {}) {
  const res = 170;
  // A bare ink cut-out on the cover needs no white edge; one in the world does.
  const rim = o.rim ? 0.09 : 0.004;
  if (!o.rim) bodyTex = clawTex = null;
  const bt = (o.rim && bodyTex) || art(SIZE.body[0], SIZE.body[1], body, { res, rim });
  const ct = (o.rim && clawTex) || art(SIZE.claw[0], SIZE.claw[1], (p) => { p.c.translate(0, 0.2); claw(p); }, { res, rim });
  if (o.rim) {
    bodyTex = bt;
    clawTex = ct;
  }
  const g = new THREE.Group();
  const bg = new THREE.PlaneGeometry(...SIZE.body);
  bg.translate(0, SIZE.body[1] / 2, 0);
  const b = new THREE.Mesh(bg, sheetMaterial(bt));
  const arms = [-1, 1].map((s) => {
    const geo = new THREE.PlaneGeometry(...SIZE.claw);
    geo.translate(0, SIZE.claw[1] / 2 - 0.2, 0);
    const m = new THREE.Mesh(geo, sheetMaterial(ct));
    m.scale.x = s;
    m.position.set(s * 0.26, 3.05, -0.02);
    g.add(m);
    return m;
  });
  g.add(b);
  if (o.hat) {
    const hat = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 1.2),
      sheetMaterial(art(1.3, 1.2, (p) => {
        p.poly(C.orange, [[-0.42, 0.22], [0.42, 0.22], [0.26, 0.7], [0.45, 0.88], [0.1, 1.0], [-0.2, 0.75]], 0.04);
        p.rect(C.white, -0.5, 0.08, 1, 0.22, 0.04, 0.1);
        p.disc(C.white, 0.46, 0.86, 0.12, undefined, 0.04);
      }, { res: 120 })),
    );
    hat.position.set(0, 4.22, 0.03);
    g.add(hat);
  }
  g.traverse((x) => {
    x.castShadow = !!o.rim;
    x.receiveShadow = true;
  });
  /** Wave the claws. `mood` 0 is asleep, 1 is delighted. */
  const wave = (t: number, mood = 1) => {
    arms[0].rotation.z = Math.sin(t * 2.6) * 0.14 * mood + 0.05;
    arms[1].rotation.z = Math.sin(t * 2.6 + 1.9) * 0.14 * mood - 0.05;
  };
  wave(0, 0);
  return { group: g, wave };
}
