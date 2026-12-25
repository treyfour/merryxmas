import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, art, card, clamp, seeded, sheetMaterial, smooth, solid, standee } from "./paper";
import { LAND, foldable, foldableShadow, landHeight, roadHeading, roadX, roadY, unfolded } from "./coast";
import { dog, gull, person, pizza, waterTower, victorian } from "./drawings";
import { COAST, DOG } from "./people";

type Tick = (t: number, carN: number) => void;

/** Lamps and windows that come on at night share these. */
export const lamps = {
  window: new THREE.MeshLambertMaterial({ color: "#39566a", emissive: "#ffc85c", emissiveIntensity: 0, side: THREE.DoubleSide }),
  bulb: new THREE.MeshLambertMaterial({ color: "#fff1c9", emissive: "#ffd98a", emissiveIntensity: 0.2 }),
};

function paint(geo: THREE.BufferGeometry, color: string) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  const c = new THREE.Color(color);
  const a = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  g.deleteAttribute("uv");
  return g;
}
const cone = (r: number, h: number, y: number, color: string, sides = 7, twist = 0) =>
  paint(new THREE.ConeGeometry(r, h, sides).rotateY(twist).translate(0, y + h / 2, 0), color);
const trunk = (r0: number, r1: number, h: number, color: string, y = 0) =>
  paint(new THREE.CylinderGeometry(r0, r1, h, 7).translate(0, y + h / 2, 0), color);
const blob = (r: number, x: number, y: number, z: number, color: string, sy = 0.8) =>
  paint(new THREE.IcosahedronGeometry(r, 1).scale(1, sy, 1).translate(x, y, z), color);

const TREES = {
  fir: () => mergeGeometries([
    trunk(0.1, 0.14, 0.8, C.bark),
    cone(1.0, 1.5, 0.5, "#2c6a4d", 7, 0), cone(0.8, 1.4, 1.25, "#357a57", 7, 0.4), cone(0.55, 1.3, 2.05, "#418a62", 7, 0.8),
  ]),
  cypress: () => mergeGeometries([
    trunk(0.12, 0.2, 1.5, "#7b5a48"),
    blob(0.95, 0.35, 1.9, 0, "#2f6650", 0.42), blob(0.8, 0.75, 2.3, 0.1, "#3b7a5c", 0.4), blob(0.55, 0.0, 2.45, -0.1, "#478a66", 0.4),
  ]),
  bush: () => mergeGeometries([blob(0.5, 0, 0.2, 0, "#5d9657", 0.7), blob(0.34, 0.42, 0.14, 0.1, "#79ab60", 0.7), blob(0.3, -0.34, 0.14, 0.2, "#4b8453", 0.7)]),
  redwood: () => mergeGeometries([
    trunk(0.34, 0.9, 10.5, "#c4694a"), trunk(0.95, 1.25, 0.6, "#a9553a"),
    cone(2.1, 2.6, 7.0, "#245a45", 8, 0), cone(1.9, 2.6, 8.7, "#2c6a4d", 8, 0.4), cone(1.55, 2.6, 10.4, "#357a57", 8, 0.8), cone(1.1, 2.7, 12.2, "#418a62", 8, 1.2),
  ]),
  fern: () => mergeGeometries(Array.from({ length: 7 }, (_, i) =>
    paint(new THREE.ConeGeometry(0.1, 0.85, 3).translate(0, 0.4, 0).rotateZ(-0.95).rotateY((i / 7) * Math.PI * 2), i % 2 ? "#5fa35d" : "#4a8d54"))),
};

function forest(add: (o: THREE.Object3D) => void) {
  const spots: Record<keyof typeof TREES, THREE.Matrix4[]> = { fir: [], cypress: [], bush: [], redwood: [], fern: [] };
  const rnd = seeded(42);
  const at = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const s = new THREE.Vector3();
  const plant = (kind: keyof typeof TREES, x: number, n: number, size: number, clear = 2.6) => {
    if (Math.abs(x - roadX(n)) < clear || x < LAND.X0 + 2 || x > LAND.X1 - 2) return;
    // Trees stand on the top sheet, so round the height down to it
    const h = landHeight(x, n);
    if (h < 0.9) return;
    if (CLEARINGS.some(([cx, cn, r]) => Math.hypot(x - cx, n - cn) < r)) return;
    at.set(x, Math.floor(h / 0.8) * 0.8 + 0.08, -n);
    q.setFromAxisAngle(up, kind === "cypress" ? (rnd() - 0.5) * 0.7 : rnd() * 6.3);
    s.setScalar(size * (0.8 + rnd() * 0.45));
    spots[kind].push(new THREE.Matrix4().compose(at, q, s));
  };
  // Scattered bushes and wind-bent cypress all the way up
  for (let i = 0; i < 1500; i++) {
    const n = -62 + rnd() * 545;
    const x = roadX(n) + (rnd() - 0.45) * 90;
    if (n > 288 && n < 366) continue;
    const r = rnd();
    plant(r < 0.55 ? "bush" : r < 0.75 ? "cypress" : "fir", x, n, r < 0.55 ? 1 : 1.05, 3);
  }
  // Conifers on the inland ridges
  for (let i = 0; i < 900; i++) {
    const n = 20 + rnd() * 450;
    plant("fir", roadX(n) + 16 + rnd() * 48, n, 1.35);
  }
  // The redwoods crowd right up to the road
  for (let i = 0; i < 330; i++) {
    const n = 290 + rnd() * 76;
    const side = rnd() < 0.5 ? -1 : 1;
    plant("redwood", roadX(n) + side * (5 + Math.pow(rnd(), 1.4) * 34), n, 0.92, 4.6);
  }
  for (let i = 0; i < 700; i++) {
    const n = 290 + rnd() * 76;
    plant("fern", roadX(n) + (rnd() - 0.5) * 26, n, 1.1, 2.1);
  }
  for (const kind of Object.keys(TREES) as (keyof typeof TREES)[]) {
    const geo = TREES[kind]();
    const mat = foldable(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), "standing");
    // Split by distance north so far-off trees are skipped
    for (let n = -70; n < 490; n += 70) {
      const list = spots[kind].filter((m) => -m.elements[14] >= n && -m.elements[14] < n + 70);
      if (!list.length) continue;
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.castShadow = mesh.receiveShadow = true;
      foldableShadow(mesh, "standing");
      add(mesh);
    }
  }
}

/** Keep trees out of these: x, n, radius. */
const CLEARINGS: [number, number, number][] = [[-6, 254, 10], [2, 92, 9], [7, 88, 6], [0, 166, 10], [-14, 436, 23], [4, 436, 7], [15, 330, 3]];

function house(w: number, h: number, d: number, wall: string, roof: string) {
  const g = new THREE.Group();
  g.add(solid(new THREE.BoxGeometry(w, h, d), card(wall), 0, h / 2, 0));
  const s = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.12, 0), new THREE.Vector2(w / 2 + 0.12, 0), new THREE.Vector2(0, w * 0.55)]);
  g.add(solid(new THREE.ExtrudeGeometry(s, { depth: d + 0.24, bevelEnabled: false }).translate(0, h, -d / 2 - 0.12), card(roof)));
  const win = new THREE.PlaneGeometry(0.28, 0.4);
  for (const side of [1, -1]) {
    for (const x of [-w * 0.24, w * 0.24]) {
      const m = new THREE.Mesh(win, lamps.window);
      m.position.set(x, h * 0.55, side * (d / 2 + 0.015));
      g.add(m);
    }
    for (const z of [-d * 0.25, d * 0.25]) {
      const m = new THREE.Mesh(win, lamps.window);
      m.position.set(side * (w / 2 + 0.015), h * 0.55, z);
      m.rotation.y = Math.PI / 2;
      g.add(m);
    }
  }
  return g;
}

function goldenGate() {
  const g = new THREE.Group();
  const red = card(C.orange);
  const deckY = roadY(-12) - 0.12;
  g.add(solid(new THREE.BoxGeometry(3.7, 0.34, 33), red, 0, deckY - 0.2, 12.5));
  for (const n of [-23, -2]) {
    for (const x of [-1.9, 1.9]) {
      g.add(solid(new THREE.BoxGeometry(0.6, 6, 0.8), red, x, 3, -n), solid(new THREE.BoxGeometry(0.46, 11, 0.62), red, x, 8.5, -n));
    }
    for (const [y, h] of [[2.4, 0.6], [7.6, 0.8], [10.4, 0.75], [13.4, 0.9]]) g.add(solid(new THREE.BoxGeometry(4.3, h, 0.42), red, 0, y, -n));
    g.add(solid(new THREE.CylinderGeometry(3, 3.4, 0.9, 10), card(C.fog), 0, 0.3, -n));
  }
  for (const x of [-1.9, 1.9]) {
    const main = Array.from({ length: 15 }, (_, i) => {
      const u = i / 14;
      return new THREE.Vector3(x, 5.4 + (2 * u - 1) ** 2 * 8.3, 23 - u * 21);
    });
    g.add(solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(main), 40, 0.11, 6), red));
    for (const [z0, z1] of [[23, 30], [2, -5]]) {
      g.add(solid(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(x, 13.7, z0), new THREE.Vector3(x, 4.7, z1)), 2, 0.11, 6), red));
    }
    const rods: THREE.BufferGeometry[] = [];
    for (let i = 1; i < 20; i++) {
      const u = i / 20;
      const top = 5.4 + (2 * u - 1) ** 2 * 8.3;
      rods.push(new THREE.BoxGeometry(0.05, top - deckY, 0.05).translate(x, (top + deckY) / 2, 23 - u * 21));
    }
    g.add(solid(mergeGeometries(rods), red));
    g.add(solid(new THREE.BoxGeometry(0.06, 0.12, 33), red, x * 0.92, deckY + 0.5, 12.5));
  }
  return g;
}

/** Everything that stands on the coast. Returns a per-frame update. */
export function makeScenery(displayFont: string) {
  const group = new THREE.Group();
  const ticks: Tick[] = [];
  const standing: { o: THREE.Object3D; n: number; y: number; ry: number }[] = [];
  const rnd = seeded(77);

  /** Place something that folds up out of the page as the car approaches. */
  const put = (o: THREE.Object3D, x: number, n: number, y = Math.floor(landHeight(x, n) / 0.8) * 0.8 + 0.12, ry = 0) => {
    const hinge = new THREE.Group();
    o.rotation.y += ry;
    hinge.add(o);
    hinge.position.set(x, y, -n);
    group.add(hinge);
    standing.push({ o: hinge, n, y, ry });
    return hinge;
  };

  forest((o) => group.add(o));

  // --- San Francisco, seen behind the bridge and from the map
  const walls = ["#f4a58f", "#fbe2a8", "#7dbdbb", "#f7f0e2", "#e98a6d", "#b7cf9a"];
  for (let i = 0; i < 46; i++) {
    const n = -34 - rnd() * 32;
    const x = -14 + rnd() * 36;
    if (Math.abs(x - roadX(n)) < 3) continue;
    const tall = x > 8 ? 2 + rnd() * 4.5 : 1 + rnd() * 0.8;
    put(x > 8
      ? solid(new THREE.BoxGeometry(1.5, tall, 1.5).translate(0, tall / 2, 0), card(["#39788a", "#8fc4c6", "#e8785c", "#f7f0e2"][i % 4]))
      : house(1.5, tall, 1.7, walls[i % 6], i % 2 ? "#a4503f" : "#46606d"), x, n);
  }
  put(solid(new THREE.ConeGeometry(1.1, 10, 4).rotateY(Math.PI / 4).translate(0, 5, 0), card(C.white)), 15, -44);
  put(goldenGate(), 0, 0, 0);

  // --- Tomales Bay: oyster bags floating in long rows
  {
    const rows = 6;
    const per = 15;
    const bag = mergeGeometries([
      paint(new THREE.BoxGeometry(0.95, 0.24, 0.52).translate(0, 0.02, 0), "#4d5a66"),
      paint(new THREE.CylinderGeometry(0.1, 0.1, 0.56, 7).rotateX(Math.PI / 2).translate(-0.34, 0.16, 0), "#20262d"),
      paint(new THREE.CylinderGeometry(0.1, 0.1, 0.56, 7).rotateX(Math.PI / 2).translate(0.34, 0.16, 0), "#20262d"),
    ]);
    const bags = new THREE.InstancedMesh(bag, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), rows * per);
    bags.castShadow = bags.receiveShadow = true;
    bags.frustumCulled = false;
    group.add(bags);
    const buoy = new THREE.SphereGeometry(0.24, 10, 8);
    const buoys: THREE.Mesh[] = [];
    for (let r = 0; r < rows; r++) for (const e of [0, 1]) {
      const b = solid(buoy, card(r % 2 ? C.orange : C.poppy, { flat: false }));
      group.add(b);
      buoys.push(b);
      b.userData = { x: -3.6 - r * 1.75, n: 84 + e * (per * 1.02 + 1.1) };
    }
    for (let r = 0; r < rows; r++) {
      const rope = solid(new THREE.BoxGeometry(0.05, 0.05, per * 1.02 + 1), card("#e9dfc6"), -3.6 - r * 1.75, 0.12, -(84 + (per * 1.02 + 1) / 2));
      group.add(rope);
    }
    const m = new THREE.Matrix4();
    const e = new THREE.Euler();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const one = new THREE.Vector3();
    ticks.push((t, carN) => {
      if (carN < 20 || carN > 140) return;
      for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
        const n = 85.2 + i * 1.02;
        const swell = Math.sin(t * 1.3 + i * 0.55 + r * 0.8);
        e.set(Math.cos(t * 1.3 + i * 0.55 + r * 0.8) * 0.09, 0, swell * 0.06);
        m.compose(v.set(-3.6 - r * 1.75, 0.16 + swell * 0.09, -n), q.setFromEuler(e), one.setScalar(Math.max(0.001, unfolded(n))));
        bags.setMatrixAt(r * per + i, m);
      }
      bags.instanceMatrix.needsUpdate = true;
      for (const b of buoys) {
        b.position.set(b.userData.x, 0.2 + Math.sin(t * 1.4 + b.userData.n + b.userData.x) * 0.1, -b.userData.n);
      }
    });

    // The oyster shack, with a sign you can read from the road
    const shack = new THREE.Group();
    shack.add(house(2.6, 1.5, 2.2, "#3d8a8c", "#f2efe4"));
    const sign = standee(3, 1.1, (p) => {
      p.rect(C.orange, -1.4, 0.12, 2.8, 0.86, 0.05, 0.12);
      p.text(C.white, "OYSTERS", 0, 0.54, 0.6, displayFont, 0.03);
    });
    sign.position.set(0, 1.45, 1.42);
    shack.add(sign);
    put(shack, 1.9, 101.5, 1.0, 0.75);
    // Someone hauling a crate in from the flat work boat
    const boat = new THREE.Group();
    boat.add(solid(new THREE.BoxGeometry(3.2, 0.3, 1.5), card("#d9dfdd"), 0, 0.25, 0));
    boat.add(solid(new THREE.BoxGeometry(0.7, 0.8, 0.7), card("#3d8a8c"), 1, 0.8, 0));
    for (let i = 0; i < 4; i++) boat.add(solid(new THREE.BoxGeometry(0.5, 0.26, 0.5), card(i % 2 ? "#e8b64a" : "#9a6d46"), -1.1 + (i % 2) * 0.56, 0.54 + (i > 1 ? 0.27 : 0), 0.3 - (i > 1 ? 0.2 : 0)));
    const skipper = standee(1.5, 2, (p) => person(p, { skin: "#c98d68", hair: "#222", jacket: "#f2a93a", hood: "#f2a93a", trousers: "#f2a93a", height: 1 }, 0, 0.04, 1));
    skipper.position.set(0.15, 0.38, 0.1);
    skipper.rotation.y = 0.9;
    boat.add(skipper);
    const spot = put(boat, -14, 101.5, 0, 0.9);
    ticks.push((t) => { spot.position.y = Math.sin(t * 1.1) * 0.07; });
    // Oysters on the half shell on the picnic table by the pull-in
    const table = new THREE.Group();
    table.add(solid(new THREE.BoxGeometry(2, 0.1, 0.9), card("#b98a5c"), 0, 0.72, 0));
    for (const x of [-0.75, 0.75]) table.add(solid(new THREE.BoxGeometry(0.1, 0.7, 0.8), card("#9a6d46"), x, 0.36, 0));
    for (const z of [-0.85, 0.85]) table.add(solid(new THREE.BoxGeometry(2, 0.08, 0.3), card("#b98a5c"), 0, 0.42, z));
    for (let i = 0; i < 6; i++) {
      const s = solid(new THREE.SphereGeometry(0.13, 7, 5, 0, 6.3, 1.7, 1.4).scale(1.3, 0.8, 1), card("#e9ecea"), -0.6 + (i % 3) * 0.3, 0.86, -0.15 + Math.floor(i / 3) * 0.3);
      table.add(s);
    }
    put(table, 1.9, 88.5, undefined, 0.5);
  }

  // --- Bodega Bay: boats, a pier and a lot of birds
  {
    const boatAt = (x: number, n: number, hull: string, ry: number, s: number) => {
      const b = new THREE.Group();
      const sh = new THREE.Shape([new THREE.Vector2(-1.5, 0.9), new THREE.Vector2(1.9, 1.05), new THREE.Vector2(1.35, 0), new THREE.Vector2(-1.35, 0)]);
      b.add(solid(new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false }).translate(0, 0, -0.55), card(hull)));
      b.add(solid(new THREE.BoxGeometry(3.1, 0.12, 1.2), card(C.white), 0, 0.92, 0));
      b.add(solid(new THREE.BoxGeometry(0.95, 0.85, 0.8), card(C.white), 0.3, 1.4, 0), solid(new THREE.BoxGeometry(1.15, 0.1, 0.95), card(C.orange), 0.3, 1.87, 0));
      b.add(solid(new THREE.CylinderGeometry(0.035, 0.05, 3, 5), card("#6d5a4b"), -0.5, 2.3, 0));
      for (const z of [-1, 1]) b.add(solid(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 4).rotateX(z * 0.7), card("#6d5a4b"), -0.5, 2, z * 0.8));
      for (const x of [-1.1, -0.9]) b.add(solid(new THREE.BoxGeometry(0.34, 0.3, 0.6), card("#d9a63a"), x, 1.1 + (x + 1.1), 0));
      b.scale.setScalar(s);
      const h = put(b, x, n, 0, ry);
      const ph = n;
      ticks.push((t) => { h.position.y = -0.15 + Math.sin(t * 1.2 + ph) * 0.09; b.rotation.z = Math.sin(t * 0.9 + ph) * 0.05; });
    };
    boatAt(-6.5, 171, "#c8452c", 0.5, 1.15);
    boatAt(-3, 162.5, "#2b6f86", -0.4, 1);
    boatAt(-9.5, 163, "#e8b64a", 2.6, 0.9);
    boatAt(-8, 177.5, "#3d8a6a", 1.2, 0.95);
    const pier = new THREE.Group();
    pier.add(solid(new THREE.BoxGeometry(9, 0.14, 1.3), card("#a98260"), 0, 1.0, 0));
    for (let i = 0; i < 5; i++) for (const z of [-0.5, 0.5]) pier.add(solid(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6), card("#7b5a42"), -4 + i * 2, 0.4, z));
    for (let i = 0; i < 4; i++) pier.add(solid(new THREE.BoxGeometry(0.55, 0.4, 0.55), card(i % 2 ? "#d9a63a" : "#c8603c"), -3.3 + (i % 2) * 0.6, 1.27 + (i > 1 ? 0.41 : 0), 0.2));
    put(pier, 3.6, 167.5, 0.1, 0);
    [["#3d8a8c", 7.4, 178], ["#c8603c", 7.2, 182.5], ["#e8b64a", 15.8, 169], ["#f7f0e2", 16, 163]].forEach(([c, x, n], i) => put(house(1.9, 1.4, 2.4, c as string, i % 2 ? "#5d6b78" : "#8a4b3a"), x as number, n as number, undefined, i * 0.25 - 0.3));

    // The flock
    const wing = new THREE.PlaneGeometry(0.62, 0.3).translate(0.31, 0, 0).rotateX(-Math.PI / 2);
    const birds = Array.from({ length: 26 }, () => {
      const b = new THREE.Group();
      const l = new THREE.Mesh(wing, card(C.white));
      const r = new THREE.Mesh(wing, card(C.white));
      l.castShadow = r.castShadow = true;
      const lw = new THREE.Group();
      lw.add(l);
      lw.scale.x = -1;
      b.add(lw, r, solid(new THREE.ConeGeometry(0.09, 0.6, 5).rotateX(-Math.PI / 2), card("#dfe5e6")));
      group.add(b);
      return { b, lw, r, a: rnd() * 6.28, R: 4 + rnd() * 9, h: 3.4 + rnd() * 5, sp: 0.28 + rnd() * 0.25, f: rnd() * 6 };
    });
    ticks.push((t, carN) => {
      const show = clamp(1 - Math.abs(carN - 166) / 70);
      for (const o of birds) {
        o.b.visible = show > 0;
        if (!show) continue;
        const a = o.a + t * o.sp;
        o.b.position.set(-3 + Math.cos(a) * o.R, o.h + Math.sin(t * 0.7 + o.f) * 0.5, -168 + Math.sin(a) * o.R * 0.8);
        o.b.rotation.y = -a - Math.PI;
        const flap = Math.sin(t * 7 + o.f) * 0.55 * (0.5 + 0.5 * Math.sin(t * 0.8 + o.f));
        o.r.rotation.z = flap + 0.15;
        o.lw.rotation.z = -flap - 0.15;
      }
    });
    const perch = standee(1, 0.8, (p) => { gull(p, 0, 0.42, 0.3); });
    put(perch, 0, 167.2, 1.2, 0.2);
  }

  // --- Jenner: theatre waves, spray, and two people in hoods with Marley
  {
    const waveSheet = (w: number, h: number, body: string, light: string, seed: number) => standee(w, h, (p) => {
      const r = seeded(seed);
      const crests: [number, number, number][] = [];
      for (let x = -w / 2 + 0.6; x < w / 2 - 0.5; x += 1.35) crests.push([x, h * (0.5 + r() * 0.22), 0.72 + r() * 0.3]);
      p.puffs(body, crests, 0.1, 0.1);
      crests.forEach(([x, y, rr]) => {
        p.puffs(C.white, [[x - rr * 0.5, y + rr * 0.62, rr * 0.4], [x, y + rr * 0.8, rr * 0.42], [x + rr * 0.5, y + rr * 0.6, rr * 0.36]], undefined, 0.05);
        // The curl
        p.line(light, Array.from({ length: 12 }, (_, i) => {
          const a = i * 0.42 - 0.3;
          return [x + Math.cos(a) * rr * (0.62 - i * 0.04), y + Math.sin(a) * rr * (0.62 - i * 0.04) - 0.1] as [number, number];
        }), 0.07, 0);
      });
    }, { res: 64, rim: 0.07 });
    const cols: [string, string][] = [["#2d8d95", "#a5dad6"], ["#1f7685", "#7cc3c4"], ["#17606f", "#5cb0b5"], ["#134f60", "#4b9ca6"]];
    for (let i = 0; i < 4; i++) {
      const s = waveSheet(24, 3.4, cols[i][0], cols[i][1], 5 + i);
      s.rotation.y = -0.42;
      group.add(s);
      const x0 = -19 - i * 1.5;
      const n0 = 249.5 - i * 3.4;
      ticks.push((t) => {
        const ph = t * 0.85 - i * 1.15;
        s.visible = unfolded(254) > 0.2;
        // Each sheet rocks towards the cliff and dips back, like a stage sea
        s.position.set(x0 + Math.sin(ph) * 1.9, -1.45 - i * 0.18 + Math.cos(ph) * 0.7 + unfolded(254) * 0.35, -n0 + Math.cos(ph) * 0.8);
        s.rotation.z = Math.sin(ph) * 0.03;
      });
    }
    const splashTex = sheetMaterial(art(7, 6.4, (p) => {
      const r = seeded(3);
      for (let i = 0; i < 9; i++) {
        const a = -0.95 + (i / 8) * 1.9;
        const L = 3.4 + r() * 1.7 - Math.abs(a) * 1.1;
        p.poly(i % 2 ? "#dff0ee" : C.white, [[-0.35 + a * 0.3, 0], [0.35 + a * 0.3, 0], [Math.sin(a) * L + 0.12, Math.cos(a) * L], [Math.sin(a) * L - 0.12, Math.cos(a) * L]], 0.06);
        p.disc(C.white, Math.sin(a) * (L + 0.25), Math.cos(a) * (L + 0.25), 0.2 + r() * 0.12, undefined, 0.05);
      }
      p.puffs(C.white, [[-1.1, 0.4, 0.55], [-0.4, 0.7, 0.7], [0.4, 0.7, 0.72], [1.1, 0.4, 0.55]], 0, 0.08);
    }, { res: 80, rim: 0.05 }));
    const splashGeo = new THREE.PlaneGeometry(7, 6.4).translate(0, 3.2, 0);
    ([[-12.6, 251.6, 0], [-11.4, 244.2, 1.9], [-16.2, 256, 3.4], [-22.6, 251.4, 4.6], [-26.6, 260, 2.7]] as const).forEach(([x, n, ph], i) => {
      const m = new THREE.Mesh(splashGeo, splashTex);
      m.castShadow = true;
      m.position.set(x, 0, -n);
      m.rotation.y = -0.42;
      group.add(m);
      ticks.push((t) => {
        const c = ((t * 0.27 + ph * 0.31) % 1) * 3;
        const k = c < 1 ? Math.sin(Math.min(1, c * 1.15) * Math.PI) : 0;
        m.visible = k > 0.01 && unfolded(254) > 0.9;
        m.scale.set(0.55 + k * 0.6, Math.max(0.01, k * (i % 2 ? 1 : 1.35)), 1);
      });
    });
    const us = standee(5.2, 2.5, (p) => {
      person(p, COAST[1], -1.1, 0.05, 1.12, { wind: 1, wave: true });
      person(p, COAST[0], 0.25, 0.05, 1.12, { wind: 1 });
      p.line(DOG.leash, [[0.68, 0.72], [1.05, 0.4], [1.5, 0.52]], 0.045, 0.01);
      dog(p, DOG, 1.62, 0.05, 1.05);
    }, { res: 190 });
    const spot = put(us, -8.2, 256.2, undefined, -0.4);
    ticks.push((t) => { spot.rotation.z = Math.sin(t * 2.3) * 0.012; });
  }

  // --- The redwoods: a tunnel book you drive through
  {
    const tones = ["#a5533a", "#8a6245", "#3b7a5c", "#b5603f", "#357055", "#99573d"];
    tones.forEach((tone, i) => {
      const n = 292 + i * 3.8;
      const frame = standee(22, 14, (p) => {
        const r = seeded(30 + i);
        p.poly(tone, [[-10.8, 0], [10.8, 0], [10.8, 13.4], [-10.8, 13.4]]);
        // An arched, slightly ragged opening
        const cut = (grow: number) => {
          const pts: [number, number][] = [];
          for (let k = 0; k <= 26; k++) {
            const a = Math.PI * (k / 26);
            const j = 1 + Math.sin(k * 2.3 + i) * 0.045 + (r() - 0.5) * 0.03;
            pts.push([Math.cos(a) * (5.4 + grow) * j, Math.max(-0.3, Math.sin(a) * (9.2 + grow) * j)]);
          }
          return pts;
        };
        const edge = cut(0);
        p.poly("rgba(255,214,140,.2)", edge.map(([x, y]) => [x * 1.13, y * 1.06]), 0);
        // Bark lines and hanging boughs
        for (let k = 0; k < 24; k++) {
          const x = (k % 2 ? 1 : -1) * (6 + r() * 4.2);
          p.line("rgba(0,0,0,.16)", [[x, 0.4 + r() * 2], [x + (r() - 0.5) * 0.5, 7 + r() * 5]], 0.1, 0);
        }
        for (let k = 0; k < 8; k++) {
          const x = -5 + k * 1.45;
          p.poly(k % 2 ? "#3b7a5c" : "#2f6650", [[x - 0.9, 10.2 + Math.sin(k) * 0.6], [x + 0.9, 10.5], [x + 0.1, 8.6 + Math.abs(x) * -0.25]], 0.14);
        }
        for (let k = 0; k < 14; k++) {
          const x = (k % 2 ? 1 : -1) * (5.6 + r() * 3.6);
          p.poly(k % 3 ? "#5d9657" : "#86ad5a", [[x - 0.3, 0], [x + 0.3, 0], [x - Math.sign(x) * 0.5, 1.1 + r() * 0.7]], 0.08);
        }
        if (p.silhouette) {
          p.c.globalCompositeOperation = "destination-out";
          p.poly("#000", edge, 0);
          p.c.globalCompositeOperation = "source-over";
        }
      }, { res: 52, rim: 0.09 });
      put(frame, roadX(n), n, roadY(n) - 0.6, roadHeading(n));
      // Kept out of the view back at Jenner
      ticks.push((_, carN) => { frame.visible = carN > 262 && carN < 1000; });
    });
    // Shafts of light between the trunks
    const shaft = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { k: { value: 1 } },
      vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec2 v;uniform float k;void main(){float a=smoothstep(0.,.35,v.y)*smoothstep(0.,.02,v.x)*smoothstep(1.,.98,v.x);gl_FragColor=vec4(vec3(1.,.86,.55)*a*.1*k,1.);}",
    });
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1 + (i % 3) * 0.7, 20), shaft);
      const n = 324 + i * 3.6;
      m.position.set(roadX(n) + Math.sin(i * 2.1) * 7, roadY(n) + 8, -n);
      m.rotation.set(0, 0.3, 0.5);
      group.add(m);
      ticks.push((_, carN) => { m.visible = Math.abs(carN - 330) < 34; });
    }
    // A banana slug, crossing in its own time
    const slug = standee(1.7, 0.8, (p) => {
      p.puffs("#f2c230", [[-0.5, 0.16, 0.13], [-0.25, 0.22, 0.19], [0.05, 0.23, 0.2], [0.35, 0.2, 0.16]], 0.04, 0.03);
      p.line("#f2c230", [[0.42, 0.28], [0.52, 0.5]], 0.04);
      p.line("#f2c230", [[0.36, 0.3], [0.38, 0.52]], 0.04);
      p.disc(C.ink, 0.52, 0.52, 0.035, undefined, 0);
      p.disc(C.ink, 0.38, 0.54, 0.035, undefined, 0);
      p.line("#c9951f", [[-0.4, 0.16], [0.3, 0.17]], 0.03, 0);
    });
    const slugSpot = put(slug, roadX(335.5) - 1.9, 335.5, roadY(335) + 0.08, 0.15);
    ticks.push((t) => { slugSpot.scale.x = 1 + Math.sin(t * 1.6) * 0.07; });
  }

  // --- Mendocino at night
  {
    const homes: [number, number, string][] = [
      [-24, 441, "#ddb6c4"], [-20.5, 444, "#9ec3c5"], [-17, 446.5, "#f0d59a"], [-13.5, 447.5, "#f7f0e2"], [-10, 448, "#e2a38b"], [-6.5, 447, "#9ec3c5"],
      [-26, 435, "#f7f0e2"], [-25, 429, "#c9b6d8"], [-21, 437.5, "#f7f0e2"], [-13, 432, "#c9b6d8"], [-18, 430, "#f0d59a"], [-5.5, 442, "#f0d59a"], [6.5, 441, "#f7f0e2"], [7, 434, "#9ec3c5"],
    ];
    homes.forEach(([x, n, c], i) => put(house(1.9 + (i % 3) * 0.25, 1.5 + (i % 2) * 0.5, 2.3, c, ["#59506f", "#7a4a3c", "#46606d"][i % 3]), x, n, undefined, ((i * 37) % 7) * 0.12 - 0.3));
    const church = new THREE.Group();
    church.add(house(2.3, 2, 3.8, "#fbf6ea", "#59506f"));
    church.add(solid(new THREE.BoxGeometry(1.1, 4.2, 1.1), card("#fbf6ea"), 0, 2.1, 2.1), solid(new THREE.ConeGeometry(0.85, 2.7, 4).rotateY(Math.PI / 4), card("#59506f"), 0, 5.5, 2.1));
    put(church, -17.2, 441, undefined, 0.5);
    for (const [x, n, a, b] of [[-22.5, 446.5, "#8c5a45", "#c98a62"], [-9, 444.5, "#5f7f86", "#a9c0bb"], [-28, 438, "#7a4a3c", "#d6a878"]] as const) {
      put(standee(2.6, 5.4, (p) => waterTower(p, 0, 0, 2.4, a, b), { res: 70 }), x, n, undefined, 0.35);
    }
    // The pizza place
    const shop = new THREE.Group();
    shop.add(standee(4.6, 4.2, (p) => {
      victorian(p, 0, 0, 3.6, 3.9, "#c8503a", C.white, true);
    }, { res: 110 }));
    shop.add(solid(new THREE.BoxGeometry(3.4, 2.6, 2.4), card("#a94330"), 0, 1.3, -1.3));
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), sheetMaterial(art(2.6, 2.6, (p) => {
      p.poly("#c97a35", [[-1, 0.75], [1, 0.75], [0.9, 1], [-0.9, 1]], 0.05);
      p.poly("#f7cf6b", [[-0.92, 0.75], [0.92, 0.75], [0, -1.1]], 0.05);
      for (const [x, y, r] of [[-0.35, 0.4, 0.2], [0.35, 0.3, 0.19], [0, -0.15, 0.18]]) p.disc("#c93a27", x, y, r, undefined, 0.03);
      for (const [x, y] of [[0, 0.5], [-0.15, 0.1], [0.2, -0.05]]) p.disc("#3f7d46", x, y, 0.07, 0.05, 0.01);
    }, { centered: true, res: 110 })));
    const signMat = sign.material as THREE.MeshLambertMaterial;
    signMat.emissiveMap = signMat.map;
    signMat.emissive.set("#ffffff");
    signMat.emissiveIntensity = 0.55;
    sign.position.set(2.6, 3.5, 0.2);
    sign.castShadow = true;
    shop.add(sign);
    ticks.push((t) => { sign.rotation.z = Math.sin(t * 1.2) * 0.07; });
    put(shop, -7.4, 437, undefined, 0.8);
    // Dinner outside, under a string of bulbs
    const party = standee(6, 2.4, (p) => {
      person(p, COAST[0], -1.25, 0.05, 1.05);
      person(p, COAST[1], 1.1, 0.05, 1.05, { wave: true });
      dog(p, DOG, 2.1, 0.05, 0.95);
      p.rect("#8c5a3c", -0.85, 0.72, 1.55, 0.12, 0.04);
      p.rect("#6f452d", -0.7, 0.05, 0.12, 0.68, 0.03);
      p.rect("#6f452d", 0.45, 0.05, 0.12, 0.68, 0.03);
      pizza(p, -0.08, 1.05, 0.52, 0.55);
    }, { res: 190 });
    put(party, -3.6, 433, undefined, 0.8);
    const bulbs = new THREE.Group();
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        bulbs.add(solid(new THREE.SphereGeometry(0.1, 8, 6), lamps.bulb, -4 + u * 8, 3.5 - Math.sin(u * Math.PI) * 0.75, s * 2.4 - 1.2));
      }
    }
    for (const x of [-4, 4]) for (const z of [-1.2, 1.2]) bulbs.add(solid(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 5), card("#5b4636"), x, 1.8, z));
    const glow = new THREE.PointLight("#ffd9a6", 0, 16, 1.4);
    glow.position.set(-0.8, 7.4, -430.2);
    group.add(glow);
    ticks.push(() => { glow.intensity = Math.max(0, lamps.bulb.emissiveIntensity - 0.2) * 26; });
    put(bulbs, -4.1, 433.5, undefined, 0.8);
  }

  // River bridges
  for (const [n0, n1] of [[215, 229], [404, 415]]) {
    for (let n = n0; n <= n1; n += 3.4) {
      const y = roadY(n);
      put(solid(new THREE.BoxGeometry(2.4, y + 1.2, 0.5).translate(0, -(y + 1.2) / 2, 0), card("#e9e0cd")), roadX(n), n, y - 0.6, roadHeading(n));
    }
  }

  const update = (t: number, carN: number) => {
    for (const s of standing) {
      const k = unfolded(s.n);
      s.o.visible = k > 0.02;
      if (k === 1) {
        if (s.o.userData.up) continue;
        s.o.userData.up = true;
      } else s.o.userData.up = false;
      s.o.rotation.x = (1 - k) * 1.5;
      s.o.position.y = s.y * smooth(0, 1, k);
    }
    for (const f of ticks) f(t, carN);
  };
  return { group, update };
}
