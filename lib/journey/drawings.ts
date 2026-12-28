import { C, seeded, type Pen } from "./paper";
import type { DOG, Look } from "./people";

type Pt = [number, number];

/** One traveller, about 1.7 units tall at height 1. `wind` blows hair and hood. */
export function person(p: Pen, look: Look, x: number, y: number, s = 1, o: { wind?: number; wave?: boolean; sit?: boolean } = {}) {
  const w = o.wind ?? 0;
  const h = look.height * s;
  const X = (v: number) => x + v * s;
  const Y = (v: number) => y + v * h;
  if (look.hood) {
    p.disc(look.hood, X(0.02 + w * 0.05), Y(1.4), 0.29 * s, 0.31 * h, 0.03);
    if (w) p.poly(look.hood, [[X(0.1), Y(1.6)], [X(0.46), Y(1.42)], [X(0.4), Y(1.2)], [X(0.1), Y(1.12)]], 0.02);
  }
  if (look.longHair) {
    p.puffs(look.hair, [
      [X(0), Y(1.36), 0.23 * s],
      [X(-0.13 + w * 0.12), Y(1.2), 0.15 * s],
      [X(0.13 + w * 0.12), Y(1.18), 0.15 * s],
      [X(0.05 + w * 0.36), Y(1.14), 0.1 * s],
    ], undefined, 0.02);
  }
  // Legs and shoes. Sitting, the knees come forward to the right
  if (o.sit) {
    for (const d of [0, 0.1]) {
      p.line(look.trousers, [[X(0), Y(0.5)], [X(0.46 + d), Y(0.5)], [X(0.5 + d * 1.6), Y(0.1)]], 0.16 * s, 0.02);
      p.rect(C.ink, X(0.42 + d * 1.6), Y(0), 0.24 * s, 0.09 * h, 0.02, 0.03 * s);
    }
  } else {
    p.rect(look.trousers, X(-0.17), Y(0.04), 0.14 * s, 0.55 * h, 0.02);
    p.rect(look.trousers, X(0.03), Y(0.04), 0.14 * s, 0.55 * h, 0.02);
    p.rect(C.ink, X(-0.21), Y(0), 0.2 * s, 0.08 * h, 0.02, 0.03 * s);
    p.rect(C.ink, X(0.02), Y(0), 0.2 * s, 0.08 * h, 0.02, 0.03 * s);
  }
  // Arms
  const arm = (pts: Pt[]) => {
    p.line(look.jacket, pts, 0.14 * s, 0.02);
    const [hx, hy] = pts[pts.length - 1];
    p.disc(look.skin, hx, hy, 0.07 * s, undefined, 0.01);
  };
  arm([[X(-0.22), Y(0.98)], [X(-0.34), Y(0.56)]]);
  arm(o.wave ? [[X(0.22), Y(0.98)], [X(0.46), Y(1.12)], [X(0.5), Y(1.45)]] : [[X(0.22), Y(0.98)], [X(0.36), Y(0.58)]]);
  // Jacket
  p.poly(look.jacket, [[X(-0.24), Y(1.08)], [X(0.24), Y(1.08)], [X(0.29 + w * 0.05), Y(0.46)], [X(-0.28), Y(0.46)]], 0.03);
  if (look.quilted) {
    for (let i = 0; i < 6; i++) p.line(look.quilted, [[X(-0.26), Y(0.54 + i * 0.09)], [X(0.26), Y(0.54 + i * 0.09)]], 0.02 * s, 0);
    p.line(C.poppy, [[X(0), Y(1.08)], [X(0), Y(0.47)]], 0.025 * s, 0);
  } else p.line("rgba(255,255,255,.28)", [[X(0), Y(1.05)], [X(0), Y(0.48)]], 0.018 * s, 0);
  // Head
  p.disc(look.skin, X(0), Y(1.33), 0.2 * s, 0.22 * h, 0.03);
  if (look.longHair) {
    p.line(look.hair, [[X(-0.17), Y(1.46)], [X(-0.2), Y(1.2)]], 0.08 * s, 0.01);
    p.line(look.hair, [[X(0.17), Y(1.46)], [X(0.2), Y(1.2)]], 0.08 * s, 0.01);
  }
  if (look.sunglasses) {
    for (const d of [-1, 1]) p.rect(look.lens ?? C.ink, X(d * 0.085 - 0.065), Y(1.31), 0.13 * s, 0.09 * h, 0.01, 0.03 * s);
    p.line(look.lens ?? C.ink, [[X(-0.19), Y(1.38)], [X(0.19), Y(1.38)]], 0.018 * s, 0);
  } else {
    p.disc(C.ink, X(-0.07), Y(1.35), 0.024 * s, undefined, 0);
    p.disc(C.ink, X(0.07), Y(1.35), 0.024 * s, undefined, 0);
  }
  if (look.glasses) {
    for (const d of [-1, 1]) {
      const [gx, gy, r] = [X(d * 0.085), Y(1.35), 0.062 * s];
      p.line(look.glasses, Array.from({ length: 13 }, (_, i) => [gx + Math.cos(i * 0.5236) * r, gy + Math.sin(i * 0.5236) * r] as Pt), 0.02 * s, 0);
    }
    p.line(look.glasses, [[X(-0.03), Y(1.36)], [X(0.03), Y(1.36)]], 0.02 * s, 0);
  }
  p.disc("rgba(230,90,70,.32)", X(-0.125), Y(1.265), 0.036 * s, undefined, 0);
  p.disc("rgba(230,90,70,.32)", X(0.125), Y(1.265), 0.036 * s, undefined, 0);
  // A proper smile
  p.poly(C.white, [[X(-0.065), Y(1.25)], [X(0.065), Y(1.25)], [X(0.035), Y(1.212)], [X(-0.035), Y(1.212)]], 0);
  p.line("#a8483c", [[X(-0.075), Y(1.255)], [X(-0.035), Y(1.208)], [X(0.035), Y(1.208)], [X(0.075), Y(1.255)]], 0.014 * s, 0);
  // Hair, hat or cap
  if (look.knitHat) {
    const { main, pattern } = look.knitHat;
    p.poly(main, [[X(-0.215), Y(1.38)], [X(-0.2), Y(1.52)], [X(-0.09), Y(1.62)], [X(0.09), Y(1.62)], [X(0.2), Y(1.52)], [X(0.215), Y(1.38)], [X(0.12), Y(1.42)], [X(-0.12), Y(1.42)]], 0.02);
    p.line(pattern, Array.from({ length: 9 }, (_, i) => [X(-0.18 + i * 0.045), Y(i % 2 ? 1.53 : 1.48)] as Pt), 0.024 * s, 0);
    for (const d of [-1, 1]) {
      p.line(main, [[X(d * 0.2), Y(1.36)], [X(d * 0.21 + w * 0.1), Y(1.12)], [X(d * 0.2 + w * 0.2), Y(0.94)]], 0.05 * s, 0.02);
      p.disc(pattern, X(d * 0.2 + w * 0.2), Y(0.92), 0.04 * s, undefined, 0.01);
    }
  } else {
    p.poly(look.hair, [
      [X(-0.21), Y(1.37)], [X(-0.2), Y(1.5)], [X(-0.07), Y(1.58)], [X(0.1), Y(1.58)], [X(0.2), Y(1.5)], [X(0.21), Y(1.37)],
      [X(0.13), Y(1.46)], [X(-0.06), Y(1.48)],
    ], 0.015);
  }
  if (look.hood) p.line(look.hood, [[X(-0.235), Y(1.3)], [X(-0.235), Y(1.5)], [X(-0.13), Y(1.64)], [X(0.13), Y(1.64)], [X(0.235), Y(1.5)], [X(0.235), Y(1.3)]], 0.075 * s, 0.03);
  if (look.cap) p.poly(look.cap, [[X(-0.2), Y(1.42)], [X(-0.12), Y(1.53)], [X(0.12), Y(1.53)], [X(0.2), Y(1.42)], [X(0), Y(1.455)]], 0.03);
  if (look.scarf) {
    p.line(look.scarf, [[X(-0.15), Y(1.08)], [X(0.15), Y(1.08)]], 0.12 * s, 0.02);
    p.line(look.scarf, [[X(-0.08), Y(1.04)], [X(-0.1), Y(0.7)]], 0.11 * s, 0.02);
  }
}

/** A small fluffy dog in profile, facing right, about 0.7 tall at s = 1. */
export function dog(p: Pen, d: typeof DOG, x: number, y: number, s = 1) {
  const X = (v: number) => x + v * s;
  const Y = (v: number) => y + v * s;
  for (const [lx, c] of [[-0.2, d.patch], [0.2, d.patch], [-0.29, d.coat], [0.12, d.coat]] as const) p.rect(c, X(lx - 0.045), Y(0), 0.09 * s, 0.26 * s, 0.015, 0.03 * s);
  p.puffs(d.coat, [[X(-0.38), Y(0.5), 0.09 * s], [X(-0.45), Y(0.6), 0.1 * s], [X(-0.38), Y(0.69), 0.08 * s]], undefined, 0.02);
  p.puffs(d.coat, [[X(-0.24), Y(0.36), 0.16 * s], [X(-0.05), Y(0.38), 0.17 * s], [X(0.14), Y(0.37), 0.16 * s]], undefined, 0.02);
  p.puffs(d.patch, [[X(-0.14), Y(0.46), 0.09 * s], [X(0.02), Y(0.47), 0.08 * s]], undefined, 0);
  p.poly(d.patch, [[X(0.13), Y(0.76)], [X(0.17), Y(0.92)], [X(0.28), Y(0.8)]], 0.02);
  p.puffs(d.coat, [[X(0.28), Y(0.68), 0.16 * s], [X(0.38), Y(0.6), 0.1 * s], [X(0.22), Y(0.58), 0.12 * s]], undefined, 0.02);
  p.poly(d.patch, [[X(0.33), Y(0.8)], [X(0.4), Y(0.91)], [X(0.44), Y(0.74)]], 0.02);
  p.disc(C.ink, X(0.33), Y(0.7), 0.024 * s, undefined, 0);
  p.disc(C.ink, X(0.47), Y(0.63), 0.032 * s, undefined, 0);
  p.line("#c9685a", [[X(0.36), Y(0.55)], [X(0.43), Y(0.555)]], 0.02 * s, 0);
  p.poly(d.bandana, [[X(0.1), Y(0.5)], [X(0.34), Y(0.5)], [X(0.24), Y(0.27)]], 0.02);
  p.line(d.stripe, [[X(0.13), Y(0.455)], [X(0.32), Y(0.455)]], 0.026 * s, 0);
  p.line(C.white, [[X(0.17), Y(0.4)], [X(0.295), Y(0.4)]], 0.018 * s, 0);
}

export function victorian(p: Pen, x: number, y: number, w: number, h: number, color: string, trim: string, lit = false) {
  const glass = lit ? "#ffd873" : "#35566b";
  p.rect(color, x - w / 2, y, w, h * 0.7, 0.06);
  p.poly(color, [[x - w * 0.54, y + h * 0.7], [x + w * 0.54, y + h * 0.7], [x, y + h]], 0.06);
  p.line(trim, [[x - w * 0.54, y + h * 0.7], [x, y + h], [x + w * 0.54, y + h * 0.7]], w * 0.06, 0.02);
  p.disc(glass, x, y + h * 0.79, w * 0.09, undefined, 0.01);
  // Bay window
  p.rect(trim, x - w * 0.42, y + h * 0.07, w * 0.5, h * 0.58, 0.04);
  for (const fy of [0.13, 0.4])
    for (const fx of [-0.36, -0.2, -0.04]) p.rect(glass, x + w * fx, y + h * fy, w * 0.1, h * 0.17, 0);
  // Door, steps
  p.arch(trim, x + w * 0.28, y, w * 0.26, h * 0.34, 0.03);
  p.arch(C.orangeDark, x + w * 0.28, y, w * 0.18, h * 0.29, 0);
  p.rect(trim, x + w * 0.17, y + h * 0.42, w * 0.22, h * 0.2, 0.02);
  p.rect(glass, x + w * 0.2, y + h * 0.44, w * 0.16, h * 0.16, 0);
}

export function tower(p: Pen, x: number, w: number, h: number, color: string, seed: number, glass = "rgba(255,255,255,.55)") {
  const rnd = seeded(seed);
  p.rect(color, x - w / 2, 0, w, h, 0.06);
  const cols = Math.max(2, Math.round(w / 0.13));
  const cell = w / cols;
  for (let i = 0; i < cols; i++)
    for (let y = 0.2; y < h - 0.12; y += 0.17)
      if (rnd() > 0.25) p.rect(glass, x - w / 2 + cell * (i + 0.25), y, cell * 0.5, 0.09, 0);
}

export function sun(p: Pen, x: number, y: number, r: number, colors: string[]) {
  colors.forEach((c, i) => p.disc(c, x, y, r * (1 - i * 0.22), undefined, 0.09));
}

export function roundTree(p: Pen, x: number, y: number, s: number, color: string, trunk: string = C.bark) {
  p.rect(trunk, x - 0.05 * s, y, 0.1 * s, 0.7 * s, 0.02);
  p.puffs(color, [[x - 0.25 * s, y + 0.75 * s, 0.26 * s], [x + 0.25 * s, y + 0.78 * s, 0.25 * s], [x, y + 1.02 * s, 0.32 * s]], undefined, 0.06);
}

export function fir(p: Pen, x: number, y: number, w: number, h: number, colors: string[]) {
  p.rect(C.bark, x - w * 0.06, y, w * 0.12, h * 0.2, 0.02);
  const n = colors.length;
  for (let i = 0; i < n; i++) {
    const b = y + h * (0.1 + (0.78 * i) / n);
    const ww = (w / 2) * (1 - (i / n) * 0.72);
    const top = Math.min(y + h, b + h * 0.42);
    p.poly(colors[i], [[x - ww, b], [x - ww * 0.5, b + h * 0.03], [x, b - h * 0.02], [x + ww * 0.5, b + h * 0.03], [x + ww, b], [x, top]], 0.07);
  }
}

export function gull(p: Pen, x: number, y: number, s: number) {
  p.poly(C.white, [[x - s, y + s * 0.35], [x - s * 0.45, y + s * 0.42], [x, y], [x + s * 0.45, y + s * 0.42], [x + s, y + s * 0.35], [x + s * 0.4, y + s * 0.2], [x, y - s * 0.18], [x - s * 0.4, y + s * 0.2]], 0.05);
}

export function waterTower(p: Pen, x: number, y: number, s: number, color: string, tank: string) {
  p.poly(color, [[x - 0.32 * s, y], [x + 0.32 * s, y], [x + 0.2 * s, y + 1.3 * s], [x - 0.2 * s, y + 1.3 * s]], 0.06);
  p.line(C.white, [[x - 0.27 * s, y + 0.3 * s], [x + 0.22 * s, y + 1.05 * s]], 0.03 * s, 0);
  p.line(C.white, [[x + 0.27 * s, y + 0.3 * s], [x - 0.22 * s, y + 1.05 * s]], 0.03 * s, 0);
  p.rect(C.white, x - 0.34 * s, y + 1.28 * s, 0.68 * s, 0.07 * s, 0.04);
  p.rect(tank, x - 0.27 * s, y + 1.35 * s, 0.54 * s, 0.46 * s, 0.05);
  p.poly(color, [[x - 0.34 * s, y + 1.8 * s], [x + 0.34 * s, y + 1.8 * s], [x, y + 2.1 * s]], 0.05);
}

/** A sheet of theatre waves, each with a white cap and a curl. */
export function waves(p: Pen, w: number, h: number, body: string, light: string, seed: number) {
  const r = seeded(seed);
  const crests: [number, number, number][] = [];
  for (let x = -w / 2 + 0.6; x < w / 2 - 0.5; x += 1.35) crests.push([x, h * (0.5 + r() * 0.22), 0.72 + r() * 0.3]);
  p.puffs(body, crests, 0.1, 0.1);
  crests.forEach(([x, y, rr]) => {
    p.puffs(C.white, [[x - rr * 0.5, y + rr * 0.62, rr * 0.4], [x, y + rr * 0.8, rr * 0.42], [x + rr * 0.5, y + rr * 0.6, rr * 0.36]], undefined, 0.05);
    p.line(light, Array.from({ length: 12 }, (_, i) => {
      const a = i * 0.42 - 0.3;
      return [x + Math.cos(a) * rr * (0.62 - i * 0.04), y + Math.sin(a) * rr * (0.62 - i * 0.04) - 0.1] as Pt;
    }), 0.07, 0);
  });
}

/** A calmer sheet of sea: a scalloped edge, with rings inside each scallop. */
export function swell(p: Pen, w: number, h: number, body: string, light: string, shift: number) {
  const r = 1.75;
  const step = 2.5;
  const at: [number, number, number][] = [];
  for (let x = -w / 2 + r + 0.2 + shift; x < w / 2 - r; x += step) at.push([x, h - r - 0.2, r]);
  p.puffs(body, at, 0.1, 0.12);
  for (const [x, y] of at) for (const k of [0.74, 0.46]) {
    p.line(light, Array.from({ length: 15 }, (_, i) => {
      const a = 0.35 + (i / 14) * (Math.PI - 0.7);
      return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k] as Pt;
    }), 0.13, 0);
  }
}
