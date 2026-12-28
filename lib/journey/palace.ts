import * as THREE from "three";
import { C, card, seeded, smooth, solid, standee } from "./paper";
import { dog, person, tower } from "./drawings";
import { pieces, post } from "./path";
import { DOG, TABLE } from "./people";
import { box } from "./shapes";
import { at, dropFront, panel, rug, table } from "./stage";

/** The hotel as a doll's house: robots on the left, the garden court, the bar on the right. */
const W = 25;
const H = 6.4;
const D = 7;
/** Room centres, left to right. */
export const ROOMS = { robots: -8.6, court: 0, bar: 8.6 };

const WARM = "#ffdf9e";

export function makePalace(font: string) {
  const g = new THREE.Group();

  // --- The street at night
  g.add(solid(new THREE.PlaneGeometry(220, 160).rotateX(-Math.PI / 2), card("#3a4468"), 0, -0.02, 0), solid(new THREE.BoxGeometry(90, 0.12, 4.6), card("#565f86"), 0, 0.04, 10.8));
  for (let i = 0; i < 9; i++) g.add(solid(new THREE.BoxGeometry(0.4, 0.02, 1.5), card("#d5dbee"), 13.6 + i * 0.8, 0.04, 14.6));
  for (const [z, seed, n, top, c] of [[-13, 3, 15, 17, ["#2c3767", "#323f74", "#273158"]], [-22, 9, 13, 25, ["#232c56", "#2a3462", "#1f274c"]]] as const) {
    const sky = standee(76, 30, (p) => {
      const r = seeded(seed);
      for (let i = 0; i < n; i++) tower(p, -34 + i * (68 / (n - 1)), 3.4 + r() * 1.8, top * (0.55 + r() * 0.55), c[i % 3], seed * 10 + i, r() < 0.5 ? "rgba(255,216,130,.75)" : "rgba(180,200,255,.3)");
    }, { res: 24, rim: 0.06 });
    g.add(at(sky, 0, 0, z));
  }

  // --- The building: upper floors stay put, the ground floor opens
  const upper = panel(W + 0.6, 7.4, (p) => {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) {
      const x = -11.6 + i * 1.45;
      const lit = (i * 7 + r * 5) % 4 !== 0;
      p.arch("#cdbfa6", x, 0.75 + r * 2.05, 0.98, 1.6, 0.03);
      p.arch(lit ? WARM : "#3a4468", x, 0.85 + r * 2.05, 0.74, 1.38, 0);
      p.line("#cdbfa6", [[x, 0.85 + r * 2.05], [x, 2.15 + r * 2.05]], 0.05, 0);
    }
    for (const y of [0, 6.75]) { p.rect("#f7ecd4", -12.8, y, 25.6, 0.48, 0.06); for (let i = 0; i < 44; i++) p.rect("#bfae90", -12.7 + i * 0.58, y - 0.14, 0.3, 0.14, 0.02); }
  }, { ground: "#e5d6b8", res: 50, glow: 0.32 });
  g.add(at(upper, 0, H + 0.15, D / 2), solid(new THREE.BoxGeometry(W + 0.6, 7.4, 2), card("#d8c8a8"), 0, H + 3.85, D / 2 - 1.05), solid(new THREE.BoxGeometry(W + 0.6, 0.3, D), card("#cdbb98"), 0, H + 0.05, 0));
  const neon = standee(9.6, 1.9, (p) => p.text("#ff5a48", "PALACE HOTEL", 0, 0.92, 1.18, font, 0.02), { res: 90, rim: 0.05 });
  const mat = neon.material as THREE.MeshLambertMaterial;
  mat.emissive.set("#ffffff");
  mat.emissiveMap = mat.map;
  mat.emissiveIntensity = 0.7;
  g.add(at(neon, 0, H + 7.7, D / 2 - 0.2));
  for (const x of [-3.4, 0, 3.4]) g.add(solid(new THREE.BoxGeometry(0.1, 0.5, 0.1), card("#4d5464"), x, H + 7.7, D / 2 - 0.3));

  const front = dropFront(W, H, (p) => {
    p.rect("#8c8069", -12.5, 0, 25, 0.5, 0.03);
    for (let i = 0; i < 9; i++) {
      const x = -11.1 + i * 2.775;
      if (i === 4) continue;
      p.arch("#cdbfa6", x, 0.5, 2.05, 4.7, 0.05);
      p.arch(i > 6 ? "#e8583c" : WARM, x, 0.62, 1.75, 4.4, 0);
      p.line("#7a6a52", [[x, 0.62], [x, 5]], 0.08, 0);
      p.line("#7a6a52", [[x - 0.87, 3.4], [x + 0.87, 3.4]], 0.08, 0);
    }
    p.arch("#f7ecd4", 0, 0, 3.4, 5.4, 0.08); p.arch(WARM, 0, 0, 2.7, 4.9, 0);
    p.rect("#7a4a34", -1.15, 0, 1.1, 3.1, 0.02); p.rect("#7a4a34", 0.05, 0, 1.1, 3.1, 0.02);
    p.rect("#a03a2c", -2.3, 3.5, 4.6, 0.6, 0.08); p.text(C.white, "THE PALACE", 0, 3.79, 0.42, font, 0);
    p.rect("#22242a", 6.75, 5.35, 3.8, 0.72, 0.05, 0.1); p.text("#ff6a50", "PIED PIPER", 8.65, 5.7, 0.52, font, 0);
    p.rect("#f7ecd4", -12.5, 6.08, 25, 0.32, 0.04);
  }, 55);
  g.add(at(front.group, 0, 0.12, D / 2 + 0.05));

  // Walls between the rooms
  for (const [x, c] of [[-W / 2, "#d9c6a4"], [-4.75, "#efe0c2"], [4.75, "#6d3a2c"], [W / 2, "#d9c6a4"]] as const) g.add(solid(new THREE.BoxGeometry(0.22, H, D), card(c), x, H / 2, 0));

  const updates = [robots(g), court(g), bar(g, font)];
  const update = (t: number, open: number) => {
    front.open(smooth(0, 1, open));
    mat.emissiveIntensity = Math.sin(t * 1.7) > -0.97 ? 0.7 : 0.25;
    for (const f of updates) f(t);
  };
  return { group: g, update };
}

type Tick = (t: number) => void;

/** Two tables, four arms, and nobody working them. */
function robots(world: THREE.Group): Tick {
  const g = at(new THREE.Group(), ROOMS.robots, 0.12, 0);
  world.add(g);
  const w = 7.5;
  g.add(rug(w, D, (p) => { for (let i = 0; i < 12; i++) p.line("rgba(60,30,15,.28)", [[-3.7, i * 0.62], [3.7, i * 0.62]], 0.03, 0); }, "#a97c58"));
  g.add(at(panel(w, H, (p) => {
    for (let i = 0; i < 34; i++) p.rect(i % 2 ? "#7a4a38" : "#5c3429", -3.75 + i * 0.221, 0, 0.17, H, 0.03);
    p.rect("#f7e6c8", -2.6, 3.9, 5.2, 0.1, 0);
  }, { ground: "#4a2a22", glow: 0.12 }), 0, 0, -D / 2 + 0.05));
  // A palm in the corner
  g.add(at(standee(2.4, 3.8, (p) => {
    p.poly(C.white, [[-0.42, 0], [0.42, 0], [0.52, 0.95], [-0.52, 0.95]], 0.03);
    for (let i = 0; i < 7; i++) { const a = 0.5 + i * 0.36; p.line(i % 2 ? "#4d8b55" : "#3b7a5c", [[0, 0.9], [Math.cos(a) * 0.45, 1.9 + Math.sin(a) * 0.5], [Math.cos(a) * 1, 2.1 + Math.sin(a) * 1.4]], 0.24, 0.03); }
  }, { res: 80 }), 2.9, 0, -2.6));

  const arms: { set: (tx: number, ty: number) => void; x: number; y: number; ph: number }[] = [];
  const shell = card("#fbfbf8", { glow: 0.18 });
  const joint = card("#58d0c9", { glow: 0.6 });
  const makeArm = (side: number, z: number, base: number, back: number, ph: number) => {
    const L1 = 1.5;
    const L2 = 1.55;
    const x0 = side * 2.75;
    const y0 = base + 0.75;
    g.add(solid(new THREE.CylinderGeometry(0.3, 0.42, 0.75, 12), shell, x0, base + 0.3, z), solid(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 12), joint, x0, base + 0.68, z));
    const limb = (L: number, r: number) => {
      const o = new THREE.Group();
      o.add(solid(new THREE.CapsuleGeometry(r, L - r, 4, 10).translate(0, L / 2, 0), shell), solid(new THREE.CylinderGeometry(r * 1.12, r * 1.12, r * 2.5, 12).rotateX(Math.PI / 2), joint));
      o.position.z = z;
      g.add(o);
      return o;
    };
    const a = limb(L1, 0.21);
    const b = limb(L2, 0.17);
    const hand = solid(new THREE.SphereGeometry(0.27, 14, 9).scale(1, 0.62, 1), shell);
    const ring = solid(new THREE.TorusGeometry(0.2, 0.045, 6, 18).rotateX(Math.PI / 2), joint);
    g.add(hand, ring);
    // Two-bone reach: shoulder to elbow to hand
    const set = (tx: number, ty: number) => {
      const [dx, dy] = [tx - x0, ty + 0.12 - y0];
      const d = Math.min(L1 + L2 - 0.02, Math.hypot(dx, dy));
      const aim = Math.atan2(dy, dx);
      const bend = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
      const a1 = aim - bend * side;
      const [ex, ey] = [x0 + Math.cos(a1) * L1, y0 + Math.sin(a1) * L1];
      a.position.set(x0, y0, z);
      a.rotation.z = a1 - Math.PI / 2;
      b.position.set(ex, ey, z);
      b.rotation.z = Math.atan2(ty + 0.12 - ey, tx - ex) - Math.PI / 2;
      hand.position.set(tx, ty, z);
      ring.position.set(tx, ty + 0.13, z);
    };
    arms.push({ set, x: side * 0.55, y: back, ph });
  };
  // One table in front, one raised a little behind
  ([[1.35, 0, 1], [-1.5, 0.75, 0]] as const).forEach(([z, base, who], i) => {
    if (base) g.add(solid(new THREE.BoxGeometry(w - 0.4, base, 2.5), card("#8a6248"), 0, base / 2, z));
    g.add(solid(new THREE.BoxGeometry(4.1, 0.5, 1.25), card("#2b3a78"), 0.1, base + 1, z), solid(new THREE.BoxGeometry(3, 0.75, 0.9), card("#2a3036"), 0.1, base + 0.38, z), solid(new THREE.BoxGeometry(4.1, 0.09, 1.28), card("#ffd98a", { glow: 0.9 }), 0.1, base + 0.72, z));
    const look = TABLE[who];
    // Face down, and very happy about it
    g.add(at(standee(4.2, 1.3, (p) => {
      p.line(look.trousers, [[0.5, 0.3], [1.85, 0.24]], 0.36, 0.02);
      p.puffs("#f4efe4", [[1.98, 0.26, 0.17]], undefined, 0.02);
      p.puffs(look.jacket, [[-0.75, 0.34, 0.3], [-0.2, 0.4, 0.34], [0.35, 0.36, 0.32]], 0.05, 0.02);
      p.line(look.jacket, [[-0.6, 0.3], [-1.15, 0.13], [-1.7, 0.12]], 0.18, 0.02);
      p.disc(look.skin, -1.78, 0.13, 0.09, undefined, 0.01);
      p.puffs("#fbfbf8", [[-1.3, 0.12, 0.16], [-1.05, 0.12, 0.16]], undefined, 0.02);
      if (look.longHair) p.puffs(look.hair, [[-1.08, 0.62, 0.3], [-0.84, 0.44, 0.2], [-0.72, 0.3, 0.14]], undefined, 0.02);
      p.disc(look.skin, -1.18, 0.5, 0.29, 0.28, 0.02);
      p.puffs(look.hair, look.longHair ? [[-1.2, 0.76, 0.17], [-0.98, 0.7, 0.18]] : [[-1.22, 0.76, 0.14], [-1.02, 0.72, 0.16], [-0.92, 0.56, 0.12]], undefined, 0.01);
      // Eyes shut
      p.line(C.ink, [[-1.42, 0.55], [-1.36, 0.51], [-1.3, 0.55]], 0.032, 0);
      p.line(C.ink, [[-1.2, 0.55], [-1.14, 0.51], [-1.08, 0.55]], 0.032, 0);
      p.line("#a8483c", [[-1.37, 0.4], [-1.27, 0.34], [-1.16, 0.4]], 0.035, 0);
      p.disc("rgba(230,90,70,.4)", -1.42, 0.43, 0.05, undefined, 0);
      p.disc("rgba(230,90,70,.4)", -1.07, 0.43, 0.05, undefined, 0);
    }, { res: 170 }), 0.1, base + 1.24, z + 0.1));
    makeArm(-1, z - 0.15, base, base + 2.02, i * 1.3);
    makeArm(1, z - 0.15, base, base + 1.98, i * 1.3 + 1.6);
  });
  const lamps = [-2.2, 0, 2.2].map((x) => solid(new THREE.SphereGeometry(0.2, 10, 8), card("#ffe7b0", { glow: 0.9 }), x, H - 0.6, -0.6));
  g.add(...lamps);
  return (t) => {
    for (const a of arms) {
      // Long strokes, with a knead at the bottom of each
      const k = t * 1.5 + a.ph;
      a.set(a.x + Math.sin(k) * 0.42 + 0.1, a.y + Math.max(0, Math.cos(k * 0.5)) * 0.5 + Math.sin(t * 6 + a.ph) * 0.035);
    }
  };
}

/** The garden court: glass roof, chandeliers, and the tree. */
function court(world: THREE.Group): Tick {
  const g = at(new THREE.Group(), ROOMS.court, 0.12, 0);
  world.add(g);
  const w = 9.3;
  g.add(rug(w, D, (p) => { for (let i = -5; i < 6; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) p.rect("#6a4a78", i * 0.93 - 0.46, j * 0.9, 0.93, 0.9, 0); }, "#8a5f86"));
  g.add(at(panel(w, H, (p) => {
    // A barrel of glass, seen end on
    p.disc("#f3dfb0", 0, 3, 4.4, 3.35, 0.05);
    p.disc("#5f8f86", 0, 3, 4.1, 3.05, 0);
    for (let i = 1; i < 12; i++) { const a = (i / 12) * Math.PI; p.line("#f3dfb0", [[0, 3], [Math.cos(a) * 4.1, 3 + Math.sin(a) * 3.05]], 0.07, 0); }
    for (const k of [0.75, 0.5, 0.25]) p.line("#f3dfb0", Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * Math.PI; return [Math.cos(a) * 4.1 * k, 3 + Math.sin(a) * 3.05 * k] as [number, number]; }), 0.07, 0);
    p.rect("#fbf0d6", -4.65, 0, 9.3, 3, 0.05);
    for (let i = 0; i < 5; i++) { p.arch("#c9a96a", -3.5 + i * 1.75, 0, 1.35, 2.7, 0.02); p.arch("#ffe7b0", -3.5 + i * 1.75, 0, 1.12, 2.55, 0); }
  }, { ground: "#e5cf9f", glow: 0.25 }), 0, 0, -D / 2 + 0.05));
  const marble: THREE.BufferGeometry[] = [];
  for (const x of [-4, 4]) for (const z of [-2.4, 0, 2.4]) marble.push(post(0.24, 4.1, x, 0.3, z, "#c99a78", 12), box(0.7, 0.3, 0.7, x, 0.15, z, "#f7ecd4"), box(0.75, 0.34, 0.75, x, 4.5, z, "#e8c97a"));
  g.add(pieces(marble));
  const tree = new THREE.Group();
  for (let i = 0; i < 5; i++) tree.add(solid(new THREE.ConeGeometry(1.45 - i * 0.24, 1.35, 9).rotateY(i * 0.4), card(["#1f5a46", "#2c6a4d"][i % 2]), 0, 1 + i * 0.72, 0));
  const lights: THREE.Mesh[] = [];
  for (let i = 0; i < 46; i++) {
    const y = i / 46;
    const a = i * 2.4;
    const r = 1.42 * (1 - y) + 0.1;
    const m = solid(new THREE.SphereGeometry(i % 3 ? 0.075 : 0.12, 8, 6), card(i % 3 ? "#ffe08a" : "#e2502e", { glow: i % 3 ? 1 : 0.35 }), Math.cos(a) * r, 0.6 + y * 3.7, Math.sin(a) * r);
    m.castShadow = false;
    lights.push(m);
  }
  tree.add(...lights, at(standee(1, 1, (p) => p.poly("#ffd04f", Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 0.18 : 0.44; return [Math.cos(a) * r, 0.5 + Math.sin(a) * r]; }), 0.02), { res: 90 }), 0, 4.3, 0));
  g.add(at(tree, 0, 0, -1));
  const chandeliers = [-2.5, 2.5].map((x) => {
    const c = new THREE.Group();
    c.add(solid(new THREE.CylinderGeometry(0.02, 0.02, 1, 4), card("#c9a96a"), 0, -0.5, 0));
    for (const [r, y, n] of [[0.62, -1.3, 10], [0.4, -0.98, 7], [0.36, -1.62, 6]] as const) for (let i = 0; i < n; i++) c.add(solid(new THREE.OctahedronGeometry(0.12), card("#fff3cf", { glow: 0.9 }), Math.cos((i / n) * 6.283) * r, y, Math.sin((i / n) * 6.283) * r));
    g.add(at(c, x, H, 0.4));
    return c;
  });
  for (const [x, z] of [[-2.7, 1.2], [2.7, 1.2], [-1.6, 2.6], [1.6, 2.6]]) {
    g.add(solid(new THREE.CylinderGeometry(0.62, 0.72, 0.8, 14), card(C.white), x, 0.42, z), at(standee(1, 1.1, (p) => { p.line(C.leaf, [[0, 0], [-0.2, 0.6]], 0.04); p.line(C.leaf, [[0, 0], [0.22, 0.65]], 0.04); p.puffs(C.white, [[-0.25, 0.66, 0.12], [-0.05, 0.8, 0.13], [0.22, 0.74, 0.13], [0.32, 0.56, 0.1]], undefined, 0.02); p.puffs("#ee93ad", [[-0.05, 0.8, 0.04], [0.22, 0.74, 0.04]], undefined, 0); }, { res: 90 }), x, 0.82, z));
  }
  return (t) => {
    tree.rotation.y = t * 0.12;
    chandeliers.forEach((c, i) => { c.rotation.y = t * 0.2; c.rotation.z = Math.sin(t * 0.8 + i) * 0.02; });
    lights.forEach((m, i) => m.scale.setScalar(0.8 + 0.4 * Math.max(0, Math.sin(t * 2.6 + i * 1.9))));
  };
}

/** The Pied Piper: dark wood, a long golden painting, and dinner. */
function bar(world: THREE.Group, font: string): Tick {
  const g = at(new THREE.Group(), ROOMS.bar, 0.12, 0);
  world.add(g);
  const w = 7.5;
  g.add(rug(w, D, (p) => { for (let i = 0; i < 9; i++) p.line("rgba(0,0,0,.25)", [[-3.7 + i * 0.93, 0], [-3.7 + i * 0.93, D]], 0.04, 0); }, "#7a3f30"));
  g.add(at(panel(w, H, (p) => {
    for (let i = 0; i < 5; i++) p.rect("#5c2f24", -3.6 + i * 1.46, 0.2, 1.3, 2.4, 0.04);
    // The painting: the piper leads the way, and look who has joined the line
    p.rect("#d3a14a", -3.55, 2.75, 7.1, 2.95, 0.12);
    p.rect("#f2b65a", -3.35, 2.95, 6.7, 2.55, 0);
    p.ridge("#d98a4a", [[-3.35, 4.2], [-2, 4.9], [-0.6, 4.3], [1, 5.1], [2.4, 4.4], [3.35, 4.8]], 2.95, 0);
    p.ridge("#8f6a3c", [[-3.35, 3.7], [-1, 4], [1.4, 3.6], [3.35, 4.1]], 2.95, 0);
    p.ridge("#5f6f3c", [[-3.35, 3.3], [0, 3.42], [3.35, 3.28]], 2.95, 0);
    const figure = (x: number, s: number, coat: string, hat: string) => { p.poly(coat, [[x - 0.2 * s, 3.2], [x + 0.2 * s, 3.2], [x + 0.11 * s, 3.2 + 0.85 * s], [x - 0.11 * s, 3.2 + 0.85 * s]], 0.01); p.disc("#eab493", x, 3.2 + 0.98 * s, 0.13 * s, undefined, 0); p.poly(hat, [[x - 0.16 * s, 3.2 + 1.03 * s], [x + 0.16 * s, 3.2 + 1.03 * s], [x - 0.06 * s, 3.2 + 1.42 * s]], 0.01); };
    figure(2.2, 1.45, "#a8352c", "#2f6650");
    p.line("#f7e6c0", [[2.34, 4.57], [2.86, 4.4]], 0.06, 0);
    figure(1.35, 0.85, "#3d6f8c", "#e8b64a"); figure(0.75, 0.75, "#f7e6c0", "#a8352c"); figure(0.2, 0.9, "#6d4a78", "#3d6f8c");
    dog(p, DOG, -0.75, 3.18, 0.95);
    p.puffs(C.orange, [[-2.0, 3.42, 0.2], [-1.78, 3.44, 0.2], [-2.28, 3.38, 0.15]], undefined, 0.01);
    for (const y of [3.7, 3.28]) p.puffs(C.orange, [[-1.42, y, 0.12], [-1.3, y + 0.06, 0.08]], undefined, 0.01);
    for (let i = 0; i < 4; i++) p.line(C.orangeDark, [[-2.2 + i * 0.14, 3.3], [-2.25 + i * 0.14, 3.12]], 0.035, 0);
  }, { ground: "#4a241d", glow: 0.22, res: 100 }), 0, 0, -D / 2 + 0.05));
  // Bottles and a long bar
  const glass: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 17; i++) glass.push(post(0.1, 0.55 + (i % 3) * 0.12, -3 + i * 0.375, 1.75, -2.9, ["#c98a35", "#3c6a44", "#8c2f35", "#e9dcc0", "#2b6f86"][i % 5], 7));
  glass.push(box(6.6, 0.1, 0.5, 0, 1.7, -2.95, "#8a5238"), box(6.6, 1.3, 0.8, 0, 0.65, -1.5, "#6d3a2a"), box(6.9, 0.14, 1.05, 0, 1.37, -1.5, "#a9683f"));
  for (const x of [-2.4, -0.8, 0.8, 2.4]) glass.push(post(0.05, 0.85, x, 0, -0.5, "#c9a96a", 6), post(0.3, 0.12, x, 0.85, -0.5, "#a03a2c", 12));
  g.add(pieces(glass));
  g.add(at(standee(1.4, 2.4, (p) => person(p, { skin: "#c98a62", hair: "#2a2320", jacket: "#22242a", trousers: "#22242a", height: 1.05 }, 0, 0.04, 1.2, { wave: true }), { res: 120 }), -2.5, 0.3, -2.2));

  // Dinner
  g.add(at(table(1.7, 1.2, 0.95, C.white, "#5c2f24"), 0, 0, 1.6));
  const seat = (i: 0 | 1, flip: number, x: number) => {
    const m = standee(2.4, 2.3, (p) => {
      p.rect("#a03a2c", -0.68, 0, 0.16, 1.7, 0.03, 0.06);
      p.rect("#a03a2c", -0.62, 0.52, 0.8, 0.16, 0.03, 0.05);
      person(p, TABLE[i], -0.2, 0.08, 1.24, { sit: true });
    }, { res: 170 });
    m.scale.x = flip;
    return at(m, x, 0.04, 1.45);
  };
  g.add(seat(0, 1, -1.5), seat(1, -1, 1.45));
  g.add(at(standee(1.9, 0.85, (p) => {
    for (const x of [-0.55, 0.55]) { p.poly("#d5e6e6", [[x - 0.13, 0.62], [x + 0.13, 0.62], [x + 0.02, 0.34], [x - 0.02, 0.34]], 0.01); p.poly("#a8352c", [[x - 0.09, 0.53], [x + 0.09, 0.53], [x + 0.02, 0.36], [x - 0.02, 0.36]], 0); p.line("#d5e6e6", [[x, 0.36], [x, 0.03]], 0.03, 0); p.line("#d5e6e6", [[x - 0.1, 0.03], [x + 0.1, 0.03]], 0.03, 0); }
    p.rect("#f7e6c0", -0.05, 0.02, 0.1, 0.4, 0.01); p.disc("#ffc24a", 0, 0.54, 0.05, 0.1, 0);
  }, { res: 160 }), 0, 1, 1.95));
  g.add(at(standee(1.5, 1.2, (p) => dog(p, DOG, 0, 0.04, 1.1), { res: 170 }), -0.1, 0.03, 3));
  const shades = [-2.6, 0, 2.6].map((x) => {
    const s = new THREE.Group();
    s.add(solid(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 4), card("#22242a"), 0, -0.45, 0), solid(new THREE.CylinderGeometry(0.2, 0.42, 0.36, 10), card("#e8583c", { glow: 0.65 }), 0, -1.05, 0));
    g.add(at(s, x, H, 1));
    return s;
  });
  g.add(at(panel(2.2, 0.5, (p) => p.text("#ff8a62", "PIED PIPER", 0, 0.25, 0.34, font, 0), { ground: "#22242a", glow: 0.5, res: 120 }), 0, 5.78, -D / 2 + 0.12));
  return (t) => shades.forEach((s, i) => { s.rotation.z = Math.sin(t * 1 + i * 2) * 0.03; });
}
