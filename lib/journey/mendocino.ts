import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, art, card, clamp, seeded, sheetMaterial, smooth, solid, standee } from "./paper";
import { BEACH, bigRiverN, landHeight, unfolded } from "./coast";
import { dog, person } from "./drawings";
import { DOG, WALK } from "./people";
import { makeRock } from "./rocks";
import type { Put, Tick } from "./scenery";
import { box, paint } from "./shapes";
import { stopAt } from "./stops";
import { makeSplash } from "./surf";

const DARK = ["#5c4a42", "#6a5549", "#4f403b", "#735c4c"];
const painted = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
/** Top of the paper sheet at a point, where things stand. */
const ground = (x: number, n: number) => Math.max(0, Math.floor(landHeight(x, n) / 0.8)) * 0.8 + 0.12;
/** Turn a cut-out to face a camera that looks from this compass bearing. */
const facing = (bearing: number) => Math.PI - (bearing * Math.PI) / 180;

/** A split-rail fence through these points. */
function fence(points: [x: number, n: number][]) {
  const parts: THREE.BufferGeometry[] = [];
  const at = (x: number, n: number) => new THREE.Vector3(x, ground(x, n), -n);
  for (const [x, n] of points) parts.push(paint(new THREE.BoxGeometry(0.2, 1.25, 0.2).translate(x, ground(x, n) + 0.55, -n), "#6f5443"));
  for (let i = 0; i + 1 < points.length; i++) {
    const a = at(...points[i]);
    const b = at(...points[i + 1]);
    const d = b.clone().sub(a);
    for (const y of [0.55, 0.95]) {
      const rail = new THREE.BoxGeometry(0.1, 0.13, d.length() + 0.2);
      rail.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize()));
      parts.push(paint(rail.translate((a.x + b.x) / 2, (a.y + b.y) / 2 + y, (a.z + b.z) / 2), y > 0.7 ? "#a07d62" : "#8d6c54"));
    }
  }
  return solid(mergeGeometries(parts), painted());
}

/** A footpath of trodden paper, laid sheet by sheet over the land. */
function path(points: [x: number, n: number][], color: string) {
  const parts: THREE.BufferGeometry[] = [];
  const curve = new THREE.CatmullRomCurve3(points.map(([x, n]) => new THREE.Vector3(x, 0, -n)));
  const steps = Math.round(curve.getLength() / 0.45);
  for (let i = 0; i < steps; i++) {
    const a = curve.getPointAt(i / steps);
    parts.push(paint(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 9).translate(a.x, ground(a.x, -a.z) + 0.03, a.z), color));
  }
  const m = solid(mergeGeometries(parts), painted());
  m.castShadow = false;
  return m;
}

/** The days in Mendocino: the rock with the hole, the art center, the headlands and Big River. */
export function makeMendocino(world: THREE.Group, put: Put, ticks: Tick[], font: string) {
  const ROCKS_STOP = stopAt("rocks");
  const ART = stopAt("art-center");
  const HEAD = stopAt("headlands");
  const RIVER = stopAt("big-river");

  /** A scene that is only drawn while we are near it in the story. */
  const scene = (from: number, to: number) => {
    const g = new THREE.Group();
    world.add(g);
    const inside: Tick[] = [];
    ticks.push((t, carN, p) => {
      g.visible = p > from && p < to && carN < 1000;
      if (g.visible) for (const f of inside) f(t, carN, p);
    });
    return { g, tick: (f: Tick) => inside.push(f) };
  };
  const splashAt = (s: ReturnType<typeof scene>, x: number, y: number, n: number, bearing: number, phase: number, size: number, tall = 1.2) => {
    const splash = makeSplash();
    splash.mesh.position.set(x, y, -n);
    splash.mesh.rotation.y = facing(bearing);
    s.g.add(splash.mesh);
    s.tick((t) => splash.update(t, phase, size, unfolded(n) > 0.9, tall));
  };

  // --- The rock with a hole through it, which the tide uncovers
  {
    const s = scene(ROCKS_STOP - 1.45, HEAD + 3);
    const rock = makeRock({ w: 25, d: 9.5, sheets: 10, seed: 5, hole: { x: 1.2, half: 1.75, sheets: 4 }, colors: DARK, top: ["#77804f", "#7f9a55", "#8fae5e"], taper: 0.3 });
    rock.position.set(-31, 0, -377);
    rock.rotation.y = facing(44);
    s.g.add(rock);
    const near = makeRock({ w: 5.6, d: 4.6, sheets: 5, seed: 9, colors: DARK, taper: 0.6 });
    near.position.set(-15.2, 0, -379);
    s.g.add(near);
    s.tick(() => { rock.scale.y = near.scale.y = Math.max(0.001, unfolded(377)); });
    splashAt(s, -23, 0, 384, 44, 0.4, 0.8);
    splashAt(s, -33, 0, 389, 44, 2.1, 0.95);
    splashAt(s, -17, 0, 382.5, 44, 3.3, 0.6);
    // Spray blowing out of the tunnel itself
    splashAt(s, -28, 0, 380, 44, 1.2, 0.34, 0.8);

    s.g.add(fence([[-20.5, 401.5], [-19.2, 398.6], [-17.4, 396.2], [-15, 394.6], [-12.4, 393.8], [-9.8, 393.4]]));
    s.g.add(path([[-6, 405], [-10, 401.5], [-14, 398.5], [-17.6, 399.8]], "#a98f72"));
    const us = standee(3.4, 2.4, (p) => {
      person(p, WALK[0], -0.55, 0.05, 1.12);
      person(p, WALK[1], 0.55, 0.05, 1.12, { wave: true });
    }, { res: 190 });
    put(us, -15.9, 397.5, undefined, facing(44));
    // Marley, posing on a driftwood stump
    const log = new THREE.Group();
    log.add(solid(new THREE.CylinderGeometry(0.4, 0.62, 2.3, 7).rotateZ(1.05), card("#4d3b33"), 0, 0.55, 0), solid(new THREE.ConeGeometry(0.42, 1.1, 6), card("#5b463b"), -1.35, 0.45, 0.2));
    const marley = standee(1.5, 1.1, (p) => dog(p, DOG, 0, 0.03, 1.1), { res: 220 });
    marley.position.set(0.35, 1.02, 0.1);
    log.add(marley);
    const spot = put(log, -11.9, 394.9, undefined, facing(44));
    s.tick((t) => { marley.rotation.z = Math.sin(t * 1.4) * 0.025; });
    ticks.push((_, carN, p) => { if (p > ART || carN > 1000) spot.visible = false; });
  }

  // --- Mendocino Art Center: the red barn, the bronze and the carved stone
  {
    const x0 = -9.5;
    const n0 = 477;
    const g = new THREE.Group();
    const b: THREE.BufferGeometry[] = [];
    // Weathered red boards under a low tin roof
    const wood = ["#8d3f35", "#a14c3d", "#7c382f", "#96483b", "#a86d5b"];
    for (let i = 0; i < 24; i++) b.push(box(0.36, 2.5 + (i / 24) * 0.9, 0.12, -7.6 + i * 0.37, 1.2 + (i / 24) * 0.45, -2.6, wood[(i * 7) % 5]));
    for (let i = 0; i < 12; i++) b.push(box(0.12, 2.5, 0.36, -7.75, 1.2, -2.8 - i * 0.37, wood[(i * 5) % 5]));
    b.push(paint(new THREE.BoxGeometry(9.8, 0.14, 5.4).rotateZ(0.095).translate(-3.1, 3.15, -4.5), "#6e7780"));
    for (let i = 0; i < 12; i++) b.push(paint(new THREE.BoxGeometry(0.05, 0.08, 5.4).translate(-4.6 + i * 0.82, 0.1, 0).rotateZ(0.095).translate(-3.1, 3.15, -4.5), "#87929b"));
    for (const x of [-6.2, -3.6]) b.push(box(1.35, 1.15, 0.1, x, 1.6, -2.52, "#4d3b33"));
    // Two kiln flues
    for (const [x, h] of [[-1.6, 2.4], [0.1, 1.8]]) b.push(paint(new THREE.CylinderGeometry(0.13, 0.13, h, 9).translate(x, 3.5 + h / 2, -4), "#b4bec5"), paint(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 9).translate(x, 3.5 + h, -4), "#7f8a93"));
    // Grey fence running off to the right
    for (let i = 0; i < 17; i++) b.push(box(0.36, 1.9 + (i % 3) * 0.05, 0.08, 1.4 + i * 0.38, 0.9, -2.4 + i * 0.06, ["#a08a7b", "#8f7a6d", "#ab9688", "#96685a"][(i * 3) % 4]));
    g.add(solid(mergeGeometries(b), painted()));
    for (const x of [-6.2, -3.6]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), card("#f7d58c", { glow: 0.45 }));
      w.position.set(x, 1.6, -2.45);
      g.add(w);
    }

    // The bronze totem on its concrete block
    const bronze = (geo: THREE.BufferGeometry, k = 0) => paint(geo, ["#7a6248", "#8d7455", "#665039"][k]);
    const ball = (r: number, x: number, y: number, z = 0, sy = 1) => new THREE.IcosahedronGeometry(r, 2).scale(1, sy, 1).translate(x, y, z);
    const t: THREE.BufferGeometry[] = [box(1.7, 1.05, 1.5, 0, 0.5, 0, "#c9c6bb"), box(1.35, 0.1, 1.15, 0, 1.08, 0, "#5d7a68")];
    for (const s of [-1, 1]) {
      t.push(bronze(new THREE.CylinderGeometry(0.2, 0.09, 1.05, 7).translate(s * 0.28, 1.65, 0)));
      t.push(bronze(new THREE.ConeGeometry(0.2, 0.6, 6).rotateZ(s * -1.9).translate(s * 0.5, 2.25, 0), 2));
      t.push(bronze(ball(0.3, s * 0.3, 3.4, 0.05), 1));
      for (let i = 0; i < 3; i++) t.push(bronze(new THREE.TorusGeometry(0.2 - i * 0.03, 0.045, 5, 10, 4).translate(s * (0.36 + i * 0.12), 4.15 + i * 0.22, 0), i));
      t.push(bronze(new THREE.ConeGeometry(0.1, 0.75, 5).rotateZ(s * -1.35).translate(s * 0.5, 3.85, 0)));
    }
    t.push(bronze(new THREE.BoxGeometry(0.75, 0.4, 0.4).translate(0, 2.25, 0)), bronze(new THREE.CylinderGeometry(0.34, 0.24, 0.75, 6).translate(0, 2.78, 0), 1), bronze(new THREE.CylinderGeometry(0.1, 0.13, 1.3, 6).translate(0, 4, 0)), bronze(ball(0.24, 0, 4.8, 0, 0.85), 1));
    const totem = solid(mergeGeometries(t), painted());
    totem.position.set(-3.1, 0, 1.1);
    g.add(totem);

    // The pale stone, with a family carved out of it
    const st: THREE.BufferGeometry[] = [];
    const stone = ["#e0cfa6", "#d3bf93", "#ecdcb6", "#c8b48a"];
    const rock = (r: number, x: number, y: number, z: number, sx: number, sy: number, k: number, d = 1) => st.push(paint(new THREE.IcosahedronGeometry(r, d).scale(sx, sy, 0.85).translate(x, y, z), stone[k]));
    rock(1.05, 0, 0.55, 0, 1.15, 0.9, 1, 0);
    rock(0.95, 0.35, 1.7, -0.1, 0.85, 1.5, 3, 0);
    rock(0.6, 0.5, 3.0, -0.1, 0.8, 1.1, 1, 0);
    // Bodies, then heads, then arms around each other
    for (const [x, y, z, r, tall] of [[-0.35, 2.35, 0.45, 0.4, 1.7], [0.42, 3.5, 0.35, 0.27, 1.6], [-0.75, 1.5, 0.55, 0.32, 1.6], [0.12, 1.4, 0.75, 0.32, 1.5]]) {
      st.push(paint(new THREE.IcosahedronGeometry(r, 1).scale(0.95, tall, 0.8).translate(x, y, z), stone[2]));
      st.push(paint(new THREE.IcosahedronGeometry(r * 0.62, 2).translate(x, y + r * tall + r * 0.42, z + 0.05), stone[0]));
      st.push(paint(new THREE.IcosahedronGeometry(r * 0.64, 1).translate(x, y + r * tall + r * 0.56, z - 0.05), stone[3]));
    }
    st.push(paint(new THREE.CapsuleGeometry(0.11, 0.95, 3, 7).rotateZ(0.95).translate(-0.02, 2.62, 0.75), stone[0]), paint(new THREE.CapsuleGeometry(0.1, 0.7, 3, 7).rotateZ(-0.6).translate(-0.6, 2.05, 0.85), stone[0]));
    for (let i = 0; i < 9; i++) st.push(paint(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 6).rotateX(1.57).translate(0.72 + Math.sin(i * 2.2) * 0.22, 1.3 + i * 0.22, 0.6 - i * 0.03), i % 2 ? stone[2] : stone[0]));
    st.push(box(3.1, 0.12, 0.22, 0, 0.03, 1.5, "#7b6656"), box(0.22, 0.12, 2.6, 1.55, 0.03, 0.2, "#7b6656"));
    const family = solid(mergeGeometries(st), painted());
    family.position.set(4.1, 0, 0.2);
    family.scale.setScalar(1.12);
    g.add(family);

    const sign = standee(5.6, 2.1, (p) => {
      for (const x of [-2.2, 2.2]) p.rect("#6f5443", x - 0.09, 0, 0.18, 1.5, 0.03);
      p.poly("#2f5f63", [[-2.6, 0.72], [2.6, 0.72], [2.6, 1.95], [-2.6, 1.95]], 0.05);
      p.text("#f7ecd2", "Mendocino", 0, 1.56, 0.46, font, 0);
      p.text("#f3c14f", "Art Center", 0, 1.05, 0.46, font, 0);
    }, { res: 120 });
    sign.position.set(0.6, 0.5, -1.7);
    sign.scale.setScalar(0.92);
    g.add(sign);
    // Someone left an easel out, with a familiar sitter
    const easel = standee(1.7, 2.2, (p) => {
      p.line("#8a5a38", [[-0.6, 0], [0, 2.1]], 0.08);
      p.line("#8a5a38", [[0.6, 0], [0, 2.1]], 0.08);
      p.poly("#fbf6ea", [[-0.62, 0.62], [0.62, 0.62], [0.62, 1.72], [-0.62, 1.72]], 0.04);
      p.poly("#7cc3c4", [[-0.55, 0.69], [0.55, 0.69], [0.55, 1.2], [-0.55, 1.2]], 0);
      p.puffs("#e2502e", [[0, 1.0, 0.15], [0, 1.18, 0.13], [0, 1.33, 0.1]], undefined, 0.01);
      for (const d of [-1, 1]) {
        p.line("#e2502e", [[0, 1.2], [d * 0.28, 1.36], [d * 0.24, 1.5]], 0.05, 0);
        p.disc("#e2502e", d * 0.24, 1.55, 0.09, undefined, 0);
      }
    }, { res: 150 });
    easel.position.set(6.8, 0, 1.6);
    g.add(easel);
    const us = standee(4.6, 2.4, (p) => {
      person(p, WALK[1], -0.9, 0.05, 1.12, { wave: true });
      person(p, WALK[0], 0.2, 0.05, 1.12);
      p.line(DOG.leash, [[0.6, 0.72], [0.95, 0.42], [1.35, 0.52]], 0.045, 0.01);
      dog(p, DOG, 1.5, 0.05, 1.05);
    }, { res: 180 });
    us.position.set(0.9, 0, 4.3);
    g.add(us);
    const hinge = put(g, x0, n0, undefined, facing(152));
    ticks.push((_, carN, p) => { if (p < ROCKS_STOP - 0.9 || p > RIVER + 0.5 || carN > 1000) hinge.visible = false; });
  }

  // --- The headlands: Mom up on the bluff, Marley and I down on the rocks
  {
    const s = scene(ART - 0.6, RIVER + 0.6);
    const look = 214;
    // A brown shelf that stands well clear of the water
    const shelf = makeRock({ w: 17, d: 9.5, sheets: 4, seed: 21, colors: ["#8a6547", "#7a5840", "#96704f", "#6a4c3a"], taper: 0.24 });
    shelf.position.set(-40.5, 0, -470);
    shelf.rotation.y = facing(look) - 0.25;
    s.g.add(shelf);
    const step = makeRock({ w: 6.4, d: 4.4, sheets: 6, seed: 8, from: 3, colors: ["#8a6547", "#a27a55", "#96704f"], taper: 0.3 });
    step.position.set(-36, 0, -475);
    s.g.add(step);
    for (const [x, n, r, h] of [[-52, 463, 4.4, 3], [-50, 480, 5.5, 4], [-56, 473, 3.4, 2]]) {
      const o = makeRock({ w: r, d: r * 0.8, sheets: h, seed: x * -1, colors: DARK, taper: 0.6 });
      o.position.set(x, 0, -n);
      s.g.add(o);
    }
    // Hollows in the rock, just darker where the spray has soaked in
    const top = 3.24;
    const damp = card("#5d4333");
    ([[-42.8, 468.6, 1.7, 0.7], [-39, 466.8, 1.2, 0.5], [-45.9, 470.4, 1.1, 0.5], [-38, 469.8, 0.8, 0.35]] as const).forEach(([x, n, rx, ry], i) => {
      const edge = Array.from({ length: 18 }, (_, k) => {
        const a = (k / 18) * Math.PI * 2;
        const j = 1 + Math.sin(a * 3 + i * 2) * 0.16 + Math.sin(a * 5 + i) * 0.1;
        return new THREE.Vector2(Math.cos(a) * rx * j, Math.sin(a) * ry * j);
      });
      const patch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(edge)).rotateX(-Math.PI / 2), damp);
      patch.position.set(x, top + 0.01, -n);
      patch.rotation.y = i * 0.5 - 0.6;
      patch.receiveShadow = true;
      s.g.add(patch);
    });
    s.tick(() => { const k = Math.max(0.001, unfolded(470)); s.g.scale.y = k; });
    splashAt(s, -44.5, 1, 477.5, look, 0.2, 1.25, 1.3);
    splashAt(s, -49, 0, 472.5, look, 1.7, 1.2, 1.2);
    splashAt(s, -54, 0, 481, look, 3.1, 1.1);
    splashAt(s, -51, 0, 465, look, 4.4, 0.7);

    const down = standee(3.8, 2.3, (p) => {
      person(p, WALK[0], -0.7, 0.05, 1.12, { wave: true, wind: 0.6 });
      p.line(DOG.leash, [[-0.28, 0.72], [0.2, 0.4], [0.72, 0.52]], 0.045, 0.01);
      dog(p, DOG, 0.86, 0.05, 1.05);
    }, { res: 190 });
    down.position.set(-41, top - 0.02, -472);
    down.rotation.y = facing(look);
    s.g.add(down);
    const mom = standee(1.8, 2.2, (p) => person(p, WALK[1], 0, 0.05, 1.12, { wave: true, wind: 0.8 }), { res: 190 });
    mom.position.set(-30.4, ground(-30.4, 477), -477);
    mom.rotation.y = facing(look);
    s.g.add(mom);
    s.g.add(path([[-13, 474], [-18, 473], [-23, 475.5], [-27, 475], [-30.5, 476.4]], "#a98f72"));
    s.tick((t) => { mom.rotation.z = Math.sin(t * 2.1) * 0.015; });
  }

  // --- Big River: squishy sand, new friends and some birds worth chasing
  {
    const s = scene(ROCKS_STOP - 0.2, RIVER + 1);
    // From the inland side, looking back at the highway bridge with the ocean past it
    const look = 97;
    const { x: bx, n: bn, rx, rn } = BEACH;
    const LONG = rx * 2;
    const DEEP = rn * 2;
    // Rippled wet sand that gives under every step
    const sandArt = art(LONG, DEEP, (p) => {
      p.disc("#7b7975", 0, 0, rx * 0.985, rn * 0.97, 0);
      p.disc("#898783", 1.2, 0.5, rx * 0.86, rn * 0.78, 0);
      const r = seeded(61);
      for (let i = 0; i < 420; i++) {
        const y = -rn + r() * DEEP;
        const x = -rx + r() * LONG;
        const e = Math.hypot(x / rx, y / rn);
        if (e > 0.88) continue;
        const w = 0.5 + r() * 1.1;
        // Ripples run across the view, parallel to the waves
        p.line(r() < 0.5 ? "#645e56" : "#b3ada2", [[x, y - w], [x + 0.16, y - w * 0.4], [x + 0.06, y + w * 0.3], [x + 0.18, y + w]], 0.06 + r() * 0.05, 0);
      }
      // Thin films of water lying on the sand, full of sky
      for (const [x, y, a, b] of [[-9, -2.6, 1.3, 2], [-1.5, -4, 1.7, 1.3], [8.5, -3, 1.1, 1.5]]) {
        p.disc("#93a9b4", x, y, a, b, 0);
        p.disc("#c6d4da", x - a * 0.2, y + b * 0.15, a * 0.6, b * 0.42, 0);
      }
    }, { centered: true, res: 42, rim: 0 });
    const sandGeo = new THREE.PlaneGeometry(LONG, DEEP, 56, 22).rotateX(-Math.PI / 2);
    const sand = new THREE.Mesh(sandGeo, sheetMaterial(sandArt));
    sand.position.set(bx, 0.46, -bn);
    sand.receiveShadow = true;
    s.g.add(sand);
    // The river itself: slow, dark and olive, nothing like the sea outside
    const water = (half: number, y: number, c: string) => {
      const pos: number[] = [];
      for (let x = 13; x < 77; x += 2) {
        const q = (a: number, d: number) => [a, y, -(bigRiverN(a) + d)];
        pos.push(...q(x, -half), ...q(x + 2, -half), ...q(x, half), ...q(x + 2, -half), ...q(x + 2, half), ...q(x, half));
      }
      const geo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.computeVertexNormals();
      s.g.add(new THREE.Mesh(geo, card(c)));
    };
    water(9, 0.2, "#5c6b60");
    water(3.4, 0.24, "#8298a0");
    // Old pilings, left from the mill days
    for (const [x, d] of [[-7, -6.4], [-8.4, -6.8], [-5.2, -7.4], [-10, -6.2]]) s.g.add(solid(new THREE.CylinderGeometry(0.13, 0.16, 1.1 + (x % 2) * 0.2, 7), card("#4d3b33"), bx + x, 0.5, -(bn + d)));
    const at = sandGeo.attributes.position as THREE.BufferAttribute;
    const flat = Float32Array.from(at.array);

    const cut = (w: number, h: number, x: number, n: number, draw: Parameters<typeof standee>[2], res = 190) => {
      const m = standee(w, h, draw, { res });
      m.position.set(x, 0.5, -n);
      m.rotation.y = facing(look);
      s.g.add(m);
      return m;
    };
    const marley = cut(1.7, 1.2, 0, bn, (p) => dog(p, DOG, 0, 0.03, 1.15), 220);
    const friend = cut(1.7, 1.2, 0, bn, (p) => dog(p, { ...DOG, coat: "#6b4a38", patch: "#3f2c24", bandana: "#e2502e", stripe: "#f3c14f" }, 0, 0.03, 1.1), 200);
    const pal = cut(1.7, 1.2, 0, bn, (p) => dog(p, { ...DOG, coat: "#f7f2e8", patch: "#2f2f36", bandana: "#3d8a6a", stripe: "#f7f2e8" }, 0, 0.03, 0.9), 200);
    const us = cut(3.4, 2.4, bx + 5.2, bn + 1.8, (p) => {
      person(p, WALK[0], -0.55, 0.05, 1.12);
      person(p, WALK[1], 0.55, 0.05, 1.12, { wave: true });
    });

    /** Where Marley is on the loop round the beach. 0 to 1. */
    const run = (k: number, out: { x: number; n: number }) => {
      const a = k * Math.PI * 2;
      out.x = bx + 0.5 - Math.cos(a) * 6.4;
      out.n = bn - 1.2 + Math.sin(a) * 2.7;
      return out;
    };
    const spot = { x: 0, n: 0 };
    const ahead = { x: 0, n: 0 };
    const gallop = (m: THREE.Mesh, k: number, t: number, hop: number) => {
      run(k % 1, spot);
      run((k + 0.01) % 1, ahead);
      m.position.set(spot.x, 0.5 + Math.abs(Math.sin(t * 7)) * hop, -spot.n);
      // Cut-outs face right on screen; from the east, right is north
      m.scale.x = ahead.n > spot.n ? 1 : -1;
      m.rotation.z = Math.sin(t * 7) * 0.12;
    };

    // Shorebirds, happily paddling until Marley arrives
    const wing = new THREE.PlaneGeometry(0.42, 0.22).translate(0.21, 0, 0).rotateX(-Math.PI / 2);
    const rnd = seeded(8);
    const birds = Array.from({ length: 13 }, (_, i) => {
      const o = new THREE.Group();
      const r = new THREE.Mesh(wing, card(C.white));
      const l = new THREE.Group();
      l.add(new THREE.Mesh(wing, card(C.white)));
      l.scale.x = -1;
      o.add(r, l, solid(new THREE.ConeGeometry(0.1, 0.5, 5).rotateX(-Math.PI / 2), card("#dfe5e6")), solid(new THREE.BoxGeometry(0.03, 0.22, 0.03), card("#d98a3a"), 0, -0.14, 0));
      s.g.add(o);
      return { o, l, r, x: bx - 3.2 - rnd() * 5, n: bn - 5 + rnd() * 2.6, f: rnd() * 6, i };
    });

    const LAP = 11;
    s.tick((t) => {
      const k = t / LAP;
      gallop(marley, k, t, 0.28);
      gallop(friend, k - 0.07 + Math.sin(t * 0.5) * 0.015, t + 1, 0.24);
      gallop(pal, k - 0.13, t + 2, 0.2);
      run(k % 1, spot);
      // The sand bounces: a dent under each of us, and rings spreading out like jelly
      for (let i = 0; i < at.count; i++) {
        const x = flat[i * 3];
        const z = flat[i * 3 + 2];
        const d = Math.hypot(x + bx - spot.x, z - bn + spot.n);
        const e = Math.hypot(x + bx - us.position.x, z - bn - us.position.z);
        const edge = 1 - smooth(0.7, 0.98, Math.hypot(x / rx, z / rn));
        at.setY(i, edge * (Math.sin(d * 2.1 - t * 9) * 0.17 * Math.exp(-d * 0.3) + Math.sin(e * 2.6 - t * 5) * 0.09 * Math.exp(-e * 0.55)));
      }
      at.needsUpdate = true;
      us.position.y = 0.5 + Math.abs(Math.sin(t * 2.5)) * 0.1;

      // Marley reaches the birds once a lap; up they go, round, and down again
      const lap = (k % 1 + 1) % 1;
      const up = smooth(0.8, 0.92, lap) + (lap < 0.45 ? 1 - smooth(0.12, 0.42, lap) : 0);
      for (const o of birds) {
        const fly = clamp(up * 1.25 - (o.i % 5) * 0.05);
        const a = t * 1.1 + o.f;
        o.o.position.set(o.x + Math.cos(a) * 3.4 * fly + fly * 2, 0.66 + fly * (2.6 + (o.i % 4) * 0.6), -o.n + Math.sin(a) * 2.2 * fly);
        o.o.rotation.y = fly > 0.1 ? -a - Math.PI : o.f + Math.sin(t * 0.8 + o.f) * 0.4;
        const flap = fly > 0.05 ? Math.sin(t * 13 + o.f) * 0.7 : -1.35;
        o.r.rotation.z = flap;
        o.l.rotation.z = -flap;
      }
    });

    // A whole tree washed down the river, roots and all
    const log = new THREE.Group();
    log.add(solid(new THREE.CylinderGeometry(0.62, 0.8, 5.4, 9).rotateX(Math.PI / 2), card("#7a6352"), 0, 0.5, -2.6), solid(new THREE.IcosahedronGeometry(1.1, 0).scale(1.1, 1, 0.6), card("#4d3b33"), 0, 0.7, 0.2));
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      log.add(solid(new THREE.ConeGeometry(0.2, 1.5, 5).translate(0, 0.9, 0).rotateZ(-a), card(i % 2 ? "#5b463b" : "#4d3b33"), 0, 0.75, 0.3));
    }
    log.position.set(bx + 2.5, 0, -(bn - 7.2));
    log.rotation.y = 1.25;
    s.g.add(log);
    // An egret, unimpressed
    cut(1, 1.9, bx - 8.5, bn - 5, (p) => {
      p.line("#3a3a3a", [[-0.05, 0], [-0.03, 0.75]], 0.04);
      p.line("#3a3a3a", [[0.1, 0], [0.08, 0.75]], 0.04);
      p.puffs(C.white, [[-0.12, 0.88, 0.2], [0.1, 0.92, 0.2]], 0.78, 0.02);
      p.line(C.white, [[0.18, 0.95], [0.3, 1.25], [0.14, 1.45], [0.2, 1.65]], 0.09, 0.02);
      p.poly("#f3a93c", [[0.22, 1.7], [0.22, 1.6], [0.48, 1.63]], 0.01);
    });
  }
}
