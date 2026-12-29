import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, card, seeded, solid, standee } from "./paper";
import { dog, gull, person, swell } from "./drawings";
import { blob, pieces, post, ribbon, scatter, type Track } from "./path";
import { DOG, PARK } from "./people";
import { box, paint } from "./shapes";
import { at, flat, mound, table } from "./stage";
import { TREES } from "./trees";

/** The ride runs west, seen from the side. `s` is how far along we are. */
const straight: Track = () => 0;
/** Where the ride starts by the lake, where the bikes stop, and where the sea begins. */
export const RIDE = { lake: 6, end: 108, sea: 129 };
/** We look at this set from the right of the path, so cut-outs turn to face that way. */
const SIDE = Math.PI / 2;

/** Golden Gate Park from Blue Heron Lake to the sand, with Hook Fish and the N at the end. */
export function makePark(font: string) {
  const g = new THREE.Group();
  g.add(at(flat(320, 200, "#7fa65a"), 0, 0, 5));
  g.add(ribbon(straight, -60, 97, 2.1, 0.03, "#b98a62"), ribbon(straight, -60, 97, 0.05, 0.05, "#e9d5b0", { dash: true }));
  const rnd = seeded(51);

  // --- Blue Heron Lake: island, waterfall, rowing boats and the bird it is named for
  const lake = new THREE.Shape(Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const j = 1 + Math.sin(a * 3) * 0.05 + Math.sin(a * 5 + 1) * 0.03;
    return new THREE.Vector2(Math.cos(a) * 9.5 * j, Math.sin(a) * 17 * j);
  }));
  const pool = (k: number, y: number, c: string) => at(solid(new THREE.ShapeGeometry(lake).rotateX(-Math.PI / 2).scale(k, 1, k), card(c)), -13.4, y, -4);
  g.add(pool(1.07, 0.04, "#d9c596"), pool(1, 0.07, "#5fb3b8"), pool(0.8, 0.1, "#4fa3ab"));
  g.add(at(mound(5.4, 8, 7, 5, ["#5d9657", "#6aa35c", "#79ab60"]), -17.5, 0.1, -5));
  const isle: Parameters<typeof scatter>[1] = [];
  for (let i = 0; i < 16; i++) isle.push([-17.5 + (rnd() - 0.5) * 7, 5 + (rnd() - 0.5) * 10, 1 + rnd() * 0.5, rnd() * 6]);
  g.add(scatter(TREES.fir(), isle, 3.2));
  const falls = standee(1.7, 4.6, (p) => {
    p.poly("#8a8f8c", [[-0.8, 0], [0.8, 0], [0.55, 4.5], [-0.5, 4.5]], 0.05);
    p.poly("#dff0ee", [[-0.45, 0.1], [0.5, 0.1], [0.26, 4.4], [-0.2, 4.4]], 0.03);
    for (const x of [-0.2, 0.05, 0.28]) p.line("#a5dad6", [[x * 0.6, 4.2], [x, 0.3]], 0.05, 0);
  }, { res: 70 });
  g.add(at(falls, -11.9, 0.1, -6.4, SIDE));
  const rower = (hull: string, look: number) => standee(2.8, 1.7, (p) => {
    p.puffs(["#e8b64a", "#c79bc0"][look], [[-0.3, 0.75, 0.22]], undefined, 0.02);
    p.disc(C.fog, -0.3, 1.12, 0.17, undefined, 0.02);
    p.line("#8a5a3c", [[-0.2, 0.75], [0.95, 0.16]], 0.05, 0.02);
    p.poly(hull, [[-1.2, 0.62], [1.2, 0.62], [0.85, 0.08], [-0.85, 0.08]], 0.05);
    p.line(C.white, [[-1.12, 0.5], [1.12, 0.5]], 0.06, 0);
  }, { res: 90 });
  const boats = [at(rower("#c8452c", 0), -8.6, 0, -12, SIDE), at(rower("#2b6f86", 1), -7.4, 0, 2, SIDE)];
  g.add(...boats);
  const heron = standee(1.8, 3, (p) => {
    p.line("#4d5464", [[-0.05, 1.3], [-0.05, 0]], 0.05, 0.01);
    p.line("#4d5464", [[0.12, 1.3], [0.16, 0.7], [0.12, 0]], 0.05, 0.01);
    p.poly("#7f98b8", [[-0.7, 1.05], [-0.1, 1.2], [0.36, 1.55], [0.2, 1.85], [-0.2, 1.75]], 0.03);
    p.line("#9fb4cc", [[0.24, 1.7], [0.42, 2.05], [0.24, 2.35], [0.36, 2.6]], 0.13, 0.02);
    p.disc(C.white, 0.38, 2.63, 0.13, undefined, 0.02);
    p.poly("#e8a13c", [[0.46, 2.68], [0.86, 2.58], [0.46, 2.57]], 0.01);
    p.line(C.ink, [[0.34, 2.7], [0.06, 2.62]], 0.045, 0);
    p.disc(C.ink, 0.42, 2.66, 0.022, undefined, 0);
  }, { res: 110 });
  g.add(at(heron, -4.6, 0.06, -11.6, SIDE));
  // Reeds along the near edge
  const reed = pieces(Array.from({ length: 7 }, (_, i) => paint(new THREE.ConeGeometry(0.05, 1 + (i % 3) * 0.3, 3).translate(0, 0.55, 0).rotateZ((i - 3) * 0.1).translate((i - 3) * 0.09, 0, (i % 2) * 0.15), i % 2 ? "#8aa84f" : "#5d9657"))).geometry;
  const reeds: typeof isle = [];
  for (let i = 0; i < 40; i++) { const a = -0.95 + rnd() * 1.9; reeds.push([-13.4 + Math.cos(a) * 9.7, 4 + Math.sin(a) * 17, 0.8 + rnd() * 0.5, rnd() * 6]); }
  g.add(scatter(reed, reeds));
  // Somebody has to mind the bikes
  g.add(at(solid(new THREE.BoxGeometry(0.5, 0.12, 5.4), card("#5d6b78")), -2.6, 0.08, 3));
  for (let i = 0; i < 4; i++) g.add(at(makeBike().group, -2.6, 0.1, 1 + i * 1.25, SIDE - 0.5));

  // --- Into the trees: tree ferns, old stone steps and trunks that lean about
  const treeFern = () => mergeGeometries([
    post(0.2, 2.5, 0, 0, 0, "#6d4a34", 7),
    ...Array.from({ length: 12 }, (_, i) => paint(new THREE.ConeGeometry(0.26, 2.5, 3).scale(1, 1, 0.3).translate(0, 1.15, 0).rotateZ(-1.12 - (i % 2) * 0.38).rotateY((i / 12) * Math.PI * 2).translate(0, 2.45, 0), ["#5fa35d", "#7dbb62", "#4a8d54"][i % 3])),
  ]);
  const twisted = () => {
    const limb = (pts: [number, number, number][], r: number) => paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), 9, r, 6), "#7d5544");
    return mergeGeometries([
      limb([[0, -0.2, 0], [0.5, 1.6, 0.1], [-0.1, 3.1, 0], [0.6, 5, 0.2]], 0.24), limb([[0.2, 2.2, 0], [-0.9, 3.3, 0.2], [-1.8, 4.7, 0]], 0.15), limb([[0.1, 3.3, 0], [1.2, 3.9, -0.2], [2.1, 4.9, 0]], 0.13),
      blob(1.5, 0.6, 5.5, 0.1, "#3b7a5c", 0.5), blob(1.25, -1.9, 5.1, 0, "#2f6650", 0.5), blob(1.2, 2.2, 5.2, 0, "#478a66", 0.5),
    ]);
  };
  const ferns: typeof isle = [];
  const bent: typeof isle = [];
  const small: typeof isle = [];
  const firs: typeof isle = [];
  for (let s = 22; s < 74; s += 1.5) {
    if ((s < 39 || s > 54) && rnd() < 0.55) ferns.push([-4 - rnd() * 6, s, 0.75 + rnd() * 0.5, rnd() * 6]);
    if (rnd() < 0.62) bent.push([-7 - rnd() * 11, s, 0.9 + rnd() * 0.4, rnd() * 6]);
    firs.push([-16 - rnd() * 16, s, 1.5 + rnd() * 0.7, rnd() * 6]);
  }
  for (let i = 0; i < 260; i++) small.push([i % 3 ? -2.7 - rnd() * 8 : 2.8 + rnd() * 5, 17 + rnd() * 56, 0.9 + rnd() * 0.7, rnd() * 6]);
  for (let i = 0; i < 40; i++) firs.push([-26 - rnd() * 24, -20 + rnd() * 100, 1.7 + rnd() * 0.8, rnd() * 6]);
  const clear = (list: typeof isle) => list.filter(([x, s]) => x > 0 || x < -9.5 || s < 41 || s > 54);
  g.add(scatter(treeFern(), ferns), scatter(twisted(), clear(bent)), scatter(TREES.fern(), clear(small)), scatter(TREES.fir(), firs));
  const steps: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) steps.push(box(0.75, 0.32 + i * 0.32, 3 - i * 0.06, -4 - i * 0.7, (0.32 + i * 0.32) / 2, -44, i % 2 ? "#a9a294" : "#958f84"));
  for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) steps.push(box(0.5, 0.36, 0.7, -3.2, 0.2 + k * 0.38, -46.2 - i * 0.74 - k * 0.3, (i + k) % 2 ? "#d3bf93" : "#c2ad80"));
  g.add(pieces(steps));
  g.add(at(mound(6, 8, 4, 9, ["#8a6a4a", "#6aa35c", "#5d9657"]), -13, 0, -44));
  g.add(at(standee(1.4, 1.1, (p) => { p.puffs("#8a8f8c", [[-0.3, 0.3, 0.24], [0, 0.36, 0.28]], 0.04, 0.02); p.puffs("#8a8f8c", [[0.34, 0.42, 0.16]], undefined, 0.02); p.poly("#8a8f8c", [[-0.5, 0.3], [-0.68, 0.75], [-0.42, 0.55]], 0.02); p.disc(C.ink, 0.38, 0.46, 0.025, undefined, 0); }, { res: 90 }), -3.1, 0, -57, SIDE));

  // --- The windmill at the end of the park, with its tulips
  const mill = new THREE.Group();
  mill.add(solid(new THREE.CylinderGeometry(1.5, 2.5, 6.4, 8), card("#8a6a4f"), 0, 3.6, 0), solid(new THREE.CylinderGeometry(2.7, 2.8, 0.7, 8), card("#c96a50"), 0, 0.35, 0), solid(new THREE.CylinderGeometry(2.75, 2.75, 0.14, 8), card(C.white), 0, 2.4, 0), solid(new THREE.SphereGeometry(1.6, 8, 5, 0, 6.3, 0, 1.57), card("#4d8b76"), 0, 6.8, 0));
  const sails = standee(9.4, 9.4, (p) => {
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + 0.4;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const P = (u: number, v: number): [number, number] => [u * c - v * s, 4.7 + u * s + v * c];
      p.line("#6d4a34", [P(0, 0), P(4.4, 0)], 0.16, 0.02);
      p.poly(C.white, [P(1, 0.08), P(4.4, 0.08), P(4.4, 0.95), P(1, 0.95)], 0.03);
      for (let i = 0; i < 8; i++) p.line("#b9a68a", [P(1.1 + i * 0.45, 0.1), P(1.1 + i * 0.45, 0.93)], 0.05, 0);
    }
    p.disc(C.orange, 0, 4.7, 0.36);
  }, { res: 55 });
  sails.geometry.translate(0, -4.7, 0);
  mill.add(at(sails, 0, 6.7, 2.15));
  g.add(at(mill, -11.5, 0, -84, SIDE));
  const tulips: typeof isle = [];
  for (let s = 77; s < 92; s += 0.75) for (let k = 0; k < 4; k++) tulips.push([-3.4 - k * 0.8, s + (k % 2) * 0.3, 1, 0]);
  const tulip = (c: string) => pieces([post(0.03, 0.4, 0, 0, 0, C.leaf, 4), blob(0.15, 0, 0.5, 0, c, 1.3, 0)]).geometry;
  ["#e2502e", "#f3c14f", "#ee93ad"].forEach((c, i) => g.add(scatter(tulip(c), tulips.filter((_, k) => Math.floor(k / 12) % 3 === i))));

  // --- Out to the edge: the N, Hook Fish, dunes, beach
  const sand = "#d9c79c";
  g.add(at(flat(320, 5, "#5d6b78"), 0, 0.07, -96.5), at(flat(320, 0.1, "#f3c14f"), 0, 0.09, -96.5));
  g.add(at(flat(320, 40, sand), 0, 0.06, -119));
  g.add(at(flat(320, 5, "#b9a883"), 0, 0.08, -(RIDE.sea - 1.4)));
  const homes = ["#f0d59a", "#9ec3c5", "#e2a38b", "#f7f0e2", "#ddb6c4"];
  for (let i = 0; i < 9; i++) {
    const w = 3.2;
    const parts = [box(w, 3.4, 3.4, 0, 1.7, 0, homes[i % 5]), box(w + 0.2, 0.2, 3.6, 0, 3.45, 0, C.white), box(1.5, 1.3, 0.14, -0.55, 0.65, 1.7, "#7a5a48"), box(0.6, 1.5, 0.14, 0.9, 0.75, 1.7, "#46606d"), box(1.8, 1.1, 0.16, -0.4, 2.4, 1.7, "#3a5b70")];
    g.add(at(pieces(parts), -24 - (i % 2) * 0.1, 0, -(72 + i * 3.4) + 0, SIDE));
  }
  const dunes: [number, number, number, number][] = [[-13, 114, 5.5, 3], [-22, 119, 7, 4], [-31, 114, 7, 5], [-6.5, 124, 0, 0]];
  const grass: typeof isle = [];
  dunes.forEach(([x, s, r, h], i) => {
    if (!h) return;
    g.add(at(mound(r, r * 0.7, h, 60 + i, [sand, "#e3d3aa"]), x, 0, -s));
    for (let k = 0; k < 26; k++) {
      const a = rnd() * 6.28;
      const q = Math.sqrt(rnd()) * 0.75;
      grass.push([x + Math.cos(a) * r * q, s + Math.sin(a) * r * 0.7 * q, 1 + rnd() * 0.6, rnd() * 6]);
    }
    grass.push([x, s, 1.3, 0]);
  });
  const tuft = pieces(Array.from({ length: 9 }, (_, i) => paint(new THREE.ConeGeometry(0.05, 1.1, 3).translate(0, 0.5, 0).rotateZ(-0.35 + (i - 4) * 0.13).rotateY(i * 0.7), i % 2 ? "#b5b45c" : "#8f9f52"))).geometry;
  dunes.forEach(([x, s, r, h]) => h && g.add(scatter(tuft, grass.filter((v) => Math.hypot(v[0] - x, v[1] - s) <= r), h * 0.8 - 0.5)));

  // Hook Fish: a little place with a big fish on it
  const shack = new THREE.Group();
  shack.add(solid(new THREE.BoxGeometry(5, 2.7, 3), card("#f7f0e2"), 0, 1.35, 0), solid(new THREE.BoxGeometry(5.4, 0.2, 3.5), card("#2b6f86"), 0, 2.8, 0), solid(new THREE.BoxGeometry(2.7, 0.12, 0.55), card("#a97248"), -0.7, 1.15, 1.7), solid(new THREE.BoxGeometry(2.5, 1.05, 0.06), card("#ffe2a0", { glow: 0.5 }), -0.7, 1.75, 1.5), solid(new THREE.BoxGeometry(0.85, 2, 0.08), card("#c8603c"), 1.7, 1, 1.52));
  const awning = standee(3.2, 0.8, (p) => { for (let i = 0; i < 8; i++) p.poly(i % 2 ? C.white : "#2b8d95", [[-1.6 + i * 0.4, 0.75], [-1.2 + i * 0.4, 0.75], [-1.2 + i * 0.4, 0.2], [-1.4 + i * 0.4, 0.05], [-1.6 + i * 0.4, 0.2]], 0.02); }, { res: 90, rim: 0 });
  awning.rotation.x = -0.6;
  awning.position.set(-0.7, 2.1, 2);
  shack.add(awning, at(standee(4.8, 2, (p) => {
    p.poly("#2b6f86", [[-2.2, 0.5], [-1.5, 1], [-0.4, 1.32], [0.9, 1.22], [1.75, 0.92], [0.9, 0.62], [-0.4, 0.52], [-1.5, 0.84], [-2.2, 1.45]], 0.05);
    p.disc(C.white, 1.25, 1.03, 0.09, undefined, 0); p.disc(C.ink, 1.27, 1.03, 0.045, undefined, 0);
    p.text(C.white, "HOOK FISH", -0.12, 0.93, 0.42, font, 0);
    p.line("#4d5464", [[1.7, 0.92], [2.1, 1.1], [2.1, 1.7]], 0.05, 0.01);
  }, { res: 120 }), 0, 2.85, 1.2));
  const chef = standee(1, 1, (p) => { p.poly(C.white, [[-0.32, 0], [0.32, 0], [0.25, 0.42], [-0.25, 0.42]], 0.02); p.disc("#d79a76", 0, 0.6, 0.19, undefined, 0.02); p.rect("#33434f", -0.2, 0.7, 0.4, 0.14, 0.02, 0.05); p.disc(C.ink, -0.06, 0.61, 0.02, undefined, 0); p.disc(C.ink, 0.07, 0.61, 0.02, undefined, 0); }, { res: 120 });
  shack.add(at(chef, -0.7, 1.22, 1.58));
  const bench = at(table(2, 0.9, 0.75, "#a97248", "#7a5a48"), 3.7, 0, 2.6);
  shack.add(bench);
  g.add(at(shack, -5.4, 0.08, -102.4, SIDE));

  // The two of us, down on the sand. Fish and chips for everybody except the gull
  const us = standee(5.4, 2.7, (p) => {
    p.puffs("#e3d3aa", [[-1.7, 0.28, 0.34], [-1.1, 0.3, 0.38], [-0.55, 0.22, 0.28]], 0, 0.03);
    person(p, PARK[1], -1.35, 0.14, 1.16, { sit: true });
    person(p, PARK[0], 0.75, 0.05, 1.16, { wave: true });
    // Fish and chips
    p.poly("#d9d0bd", [[-0.98, 0.72], [-0.32, 0.72], [-0.42, 0.5], [-0.88, 0.5]], 0.02);
    p.poly("#e0a23c", [[-0.92, 0.74], [-0.42, 0.98], [-0.36, 0.76]], 0.02);
    for (let i = 0; i < 5; i++) p.rect("#f7d774", -0.86 + i * 0.09, 0.7, 0.05, 0.3 - (i % 2) * 0.07, 0.01);
    p.poly("#d9d0bd", [[0.98, 0.98], [1.42, 0.98], [1.36, 0.76], [1.04, 0.76]], 0.02);
    p.poly("#e0a23c", [[1, 0.98], [1.34, 1.2], [1.4, 1]], 0.02);
  }, { res: 190 });
  g.add(at(us, -1.6, 0.1, -112.6, 0.96));
  const thief = at(standee(1.1, 1, (p) => { p.line("#e8a13c", [[-0.05, 0.3], [-0.05, 0]], 0.04); p.line("#e8a13c", [[0.1, 0.3], [0.1, 0]], 0.04); p.puffs(C.white, [[-0.1, 0.42, 0.18], [0.08, 0.44, 0.17]], undefined, 0.02); p.poly("#8a94a0", [[-0.45, 0.42], [0.08, 0.6], [0.1, 0.4]], 0.02); p.disc(C.white, 0.24, 0.72, 0.13, undefined, 0.02); p.poly("#e8a13c", [[0.34, 0.76], [0.52, 0.69], [0.34, 0.67]], 0.01); p.disc(C.ink, 0.28, 0.75, 0.022, undefined, 0); }, { res: 130 }), 1.7, 0.1, -110.6, 0.7);
  g.add(thief);
  const marley = standee(2.3, 1.7, (p) => dog(p, DOG, 0, 0.05, 1.5), { res: 150 });
  g.add(marley);
  // Paw prints and footprints
  const prints: typeof isle = [];
  for (let i = 0; i < 44; i++) prints.push([8 - i * 0.42, 119.2 + Math.sin(i * 0.4) * 1 + (i % 2) * 0.26, 1, 0]);
  const print = scatter(paint(new THREE.CircleGeometry(0.1, 7).rotateX(-Math.PI / 2), "#b39f77"), prints, 0.09);
  print.castShadow = false;
  g.add(print);

  // --- The Pacific again
  g.add(at(flat(520, 400, "#1f7685"), 0, 0.1, -(RIDE.sea + 201.5)));
  const wash = Array.from({ length: 2 }, (_, i) => {
    const m = flat(320, 3.4, i ? "#8fd0cb" : C.white);
    g.add(m);
    return m;
  });
  const rows = ([["#8fd0cb", "#dff0ee"], ["#4fa3a5", "#a5dad6"], ["#2d8d95", "#8fd0cb"], ["#1f7685", "#7cc3c4"], ["#17606f", "#5cb0b5"]] as const).map(([a, b], i) => {
    const m = standee(110, 4.4, (p) => swell(p, 110, 4.4, a, b, (i % 2) * 1.25), { res: 24, rim: 0.1 });
    g.add(m);
    return m;
  });
  const gulls = Array.from({ length: 6 }, (_, i) => {
    const m = standee(1.7, 1, (p) => gull(p, 0, 0.5, 0.6), { res: 80 });
    m.rotation.y = 0.9;
    g.add(m);
    return { m, i };
  });

  // --- The N, home to the city
  const train = makeTrain(font);
  g.add(train.group);
  const rail: THREE.BufferGeometry[] = [];
  for (let s = 62; s < 108; s += 1) rail.push(box(1.7, 0.05, 0.28, 3.6, 0.1, -s, "#8a6a4f"));
  for (const x of [3.05, 4.15]) rail.push(box(0.09, 0.09, 46, x, 0.16, -84.5, "#7d8790"));
  g.add(pieces(rail));

  const bikes = [makeBike(1), makeBike(0)];
  bikes.forEach((b) => { b.group.rotation.y = SIDE; g.add(b.group); });

  /**
   * `s` is how far the bikes have come and `riding` says we are still on them.
   * `trainS` is where the N is. `ours` and `up` say how far we, and the train,
   * have folded up off the page.
   */
  const update = (t: number, s: number, riding: boolean, trainS: number | null, ours: number, up: number) => {
    bikes.forEach((b, i) => {
      const x = s + (i ? -1.9 : 1.5);
      b.group.visible = riding;
      b.group.position.set(i ? 0.5 : -0.4, 0.1 + Math.abs(Math.sin(x * 2.2 + i)) * 0.05, -x);
      b.update(t, x);
    });
    us.visible = marley.visible = thief.visible = ours > 0.02;
    us.rotation.set((ours - 1) * 1.5, 0.96, 0, "YXZ");
    train.group.visible = trainS !== null && up > 0.02;
    if (trainS !== null) {
      train.group.position.set(3.6, 0.2 + Math.sin(trainS * 3) * 0.02, -trainS);
      train.group.rotation.set((up - 1) * 1.5, SIDE, 0, "YXZ");
    }
    boats.forEach((b, i) => { b.position.z = [-12, 2][i] - Math.sin(t * 0.25 + i * 2) * 2; b.position.y = 0.04 + Math.sin(t * 1.4 + i) * 0.05; });
    heron.rotation.z = Math.sin(t * 0.9) * 0.025;
    sails.rotation.z = -t * 0.55;
    // Marley, racing the sea
    const k = t * 0.16;
    const x = 2.2 + Math.sin(k * Math.PI * 2) * 4.2;
    marley.position.set(x, 0.1 + Math.abs(Math.sin(t * 8)) * 0.38, -119.5 - Math.cos(k * Math.PI * 2) * 1.6);
    marley.rotation.set(0, 0.8, Math.sin(t * 16) * 0.05);
    marley.scale.x = Math.cos(k * Math.PI * 2) > 0 ? 1 : -1;
    thief.position.x = 1.7 - Math.max(0, Math.sin(t * 0.5)) * 0.9;
    thief.scale.x = -1;
    thief.position.y = 0.1 + Math.abs(Math.sin(t * 5)) * 0.05;
    wash.forEach((m, i) => m.position.set(0, 0.14 - i * 0.01, -(RIDE.sea + 0.6 - i * 0.7 - (0.5 + Math.sin(t * 0.7) * 0.5) * 2.2)));
    rows.forEach((m, i) => {
      const ph = t * 0.8 - i * 1.2;
      m.position.set(-12 + Math.sin(ph) * 0.8, -3.1 + i * 0.16 + Math.cos(ph) * 0.35, -(RIDE.sea + 2.2 + i * 2.6) + Math.sin(ph) * 0.7);
    });
    gulls.forEach(({ m, i }) => m.position.set(-2 - ((t * 1.3 + i * 5) % 30), 6 + (i % 3) * 1.5 + Math.sin(t + i) * 0.5, -120 - i * 2.2));
  };
  return { group: g, update, heading: SIDE };
}

/** A shared e-bike, seen from the side and facing right. `rider` 0 is tall, 1 has Marley in the basket. */
function makeBike(rider?: 0 | 1) {
  const g = new THREE.Group();
  const wheel = () => standee(1.3, 1.3, (p) => {
    p.line(C.ink, Array.from({ length: 33 }, (_, i) => [Math.cos(i * 0.19635) * 0.52, 0.65 + Math.sin(i * 0.19635) * 0.52] as [number, number]), 0.09, 0);
    for (let i = 0; i < 6; i++) p.line("#c3ccd2", [[0, 0.65], [Math.cos(i * 1.047) * 0.48, 0.65 + Math.sin(i * 1.047) * 0.48]], 0.03, 0);
    p.disc("#e94fa8", 0, 0.65, 0.12, undefined, 0);
  }, { res: 110, rim: 0.02 });
  const wheels = [-0.85, 0.85].map((x) => {
    const w = wheel();
    w.geometry.translate(0, -0.65, 0);
    w.position.set(x, 0.58, 0);
    g.add(w);
    return w;
  });
  const frame = standee(3.4, 3.4, (p) => {
    const body = "#eef1f2";
    p.line(body, [[-0.85, 0.58], [-0.3, 1.18], [-0.12, 0.62], [-0.85, 0.58]], 0.09, 0.02);
    p.line(body, [[-0.12, 0.62], [0.3, 0.72], [0.66, 1.2]], 0.2, 0.03);
    p.line("#e94fa8", [[0, 0.7], [0.3, 0.78], [0.56, 1.1]], 0.07, 0);
    p.line("#5d6b78", [[0.85, 0.58], [0.62, 1.5], [0.42, 1.6]], 0.08, 0.02);
    p.line(body, [[1.36, 0.72], [1.1, 1.08], [0.7, 1.16]], 0.07, 0.02);
    p.line(C.ink, [[-0.5, 1.3], [-0.16, 1.32]], 0.13, 0.02);
    if (rider === undefined) { p.rect("#5d6b78", 0.72, 1.18, 0.5, 0.3, 0.02); return; }
    const look = PARK[rider];
    const [hx, hy] = [-0.3, 1.36];
    // Leg on the pedal, body leaning in, arms to the bars
    p.line(look.trousers, [[hx, hy], [0.24, 1.12], [0.06, 0.6]], 0.2, 0.02);
    p.rect(C.ink, -0.04, 0.48, 0.3, 0.12, 0.02, 0.04);
    p.c.save();
    p.c.translate(hx - 0.02, hy - 0.42);
    p.c.rotate(-0.13);
    p.c.beginPath();
    p.c.rect(-1.2, 0.44, 2.4, 2);
    p.c.clip();
    person(p, look, 0, 0, 1.02);
    p.c.restore();
    p.line(look.jacket, [[-0.02, 2.0], [0.24, 1.68], [0.5, 1.62]], 0.15, 0.02);
    p.disc(look.skin, 0.52, 1.62, 0.075, undefined, 0.01);
    if (rider === 1) dog(p, DOG, 0.9, 1.26, 0.92);
    p.poly("#8a94a0", [[0.6, 1.62], [1.3, 1.62], [1.2, 1.18], [0.7, 1.18]], 0.03);
    for (let i = 0; i < 4; i++) p.line("#6b7680", [[0.72 + i * 0.16, 1.58], [0.75 + i * 0.14, 1.22]], 0.025, 0);
    if (rider === 0) p.puffs("#b98a52", [[0.78, 1.7, 0.1], [1, 1.74, 0.12], [1.16, 1.68, 0.09]], undefined, 0.02);
  }, { res: 150 });
  frame.position.z = 0.03;
  g.add(frame);
  return {
    group: g,
    update: (t: number, s: number) => {
      for (const w of wheels) w.rotation.z = -s / 0.58;
      frame.rotation.z = Math.sin(t * 3 + s) * 0.012;
    },
  };
}

/** The N Judah, facing right, with us at the window. */
function makeTrain(font: string) {
  const g = new THREE.Group();
  const [W, H] = [12, 3];
  g.add(solid(new THREE.BoxGeometry(W - 0.2, 2.35, 1.5), card("#d5dbdd"), 0, 1.55, -0.02), solid(new THREE.BoxGeometry(W - 1.2, 0.24, 1.1), card("#8a94a0"), 0, 2.82, 0));
  for (const x of [-4, 0, 4]) g.add(solid(new THREE.BoxGeometry(1.8, 0.4, 1.2), card("#33434f"), x, 0.25, 0));
  const side = standee(W, H + 0.2, (p) => {
    p.rect("#eef1f2", -5.95, 0.4, 11.9, 2.4, 0.04, 0.25);
    p.rect("#c8342c", -5.95, 0.4, 11.9, 0.5, 0, 0.1);
    p.rect("#33434f", -5.8, 1.35, 11.6, 1.05, 0.02, 0.1);
    for (let i = 0; i < 8; i++) p.rect("#ffe7b0", -5.6 + i * 1.42, 1.43, 1.24, 0.9, 0, 0.06);
    const clip = (i: number, draw: () => void) => {
      p.c.save();
      p.c.beginPath();
      p.c.rect(-5.6 + i * 1.42, 1.43, 1.24, 0.9);
      p.c.clip();
      draw();
      p.c.restore();
    };
    clip(3, () => person(p, PARK[1], -0.72, 0.62, 1.02));
    clip(4, () => { person(p, PARK[0], 0.66, 0.42, 1.02); });
    clip(5, () => dog(p, DOG, 2.02, 1.2, 1.25));
    for (const x of [-3.0, 3.98]) { p.rect("#b9c2c6", x - 0.05, 0.5, 1.12, 2.1, 0.02); p.rect("#ffe7b0", x + 0.08, 1.2, 0.38, 1.25, 0); p.rect("#ffe7b0", x + 0.56, 1.2, 0.38, 1.25, 0); }
    p.rect("#22242a", -1.6, 2.44, 3.2, 0.34, 0.01, 0.04);
    p.text("#ffb13c", "N  JUDAH", 0, 2.6, 0.27, font, 0);
    p.disc(C.white, -5.2, 0.64, 0.2, undefined, 0);
  }, { res: 110 });
  side.position.z = 0.76;
  g.add(side);
  g.add(solid(new THREE.BoxGeometry(0.06, 1.1, 0.06).rotateZ(0.7), card("#33434f"), -0.9, 3.35, 0), solid(new THREE.BoxGeometry(0.06, 1.1, 0.06).rotateZ(-0.7), card("#33434f"), -0.9, 4.05, 0));
  return { group: g };
}

