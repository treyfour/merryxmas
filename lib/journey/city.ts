import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, card, seeded, solid } from "./paper";
import { CROSSINGS, foldable, foldableShadow, landHeight, roadY } from "./coast";
import { box, paint } from "./shapes";
import { ribbon, scatter } from "./path";
import type { Put, Tick } from "./scenery";


const TOP = -207;
/** The crooked street, set on the hill to the right of ours. */
const LOMBARD = { x: 8.2, n: -155.5 };
const END = -88;

/** A San Francisco Victorian, front towards +z. Sunk below ground so it can sit on a hill. */
function victorian(wall: string, trim: string, roof: string, h: number) {
  const glass = "#3a5b70";
  const gable = new THREE.Shape([new THREE.Vector2(-1.25, 0), new THREE.Vector2(1.25, 0), new THREE.Vector2(0, 1.25)]);
  const parts = [
    box(2.3, h + 1.6, 2.8, 0, h / 2 - 0.8, 0, wall),
    paint(new THREE.ExtrudeGeometry(gable, { depth: 3, bevelEnabled: false }).translate(0, h, -1.5), roof),
    paint(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-1, 0), new THREE.Vector2(1, 0), new THREE.Vector2(0, 1)]), { depth: 0.06, bevelEnabled: false }).translate(0, h, 1.5), wall),
    box(2.5, 0.14, 3.05, 0, h, 0, trim),
    // Bay window, two storeys
    box(1.15, h - 0.7, 0.45, -0.45, h / 2 + 0.05, 1.5, trim),
    box(1.25, 0.12, 0.55, -0.45, h - 0.3, 1.5, trim),
    // Door, steps and the little window over them
    box(0.72, 1.35, 0.1, 0.68, 1.15, 1.42, trim),
    box(0.5, 1.15, 0.14, 0.68, 1.08, 1.42, "#b2452f"),
    box(0.8, 0.5, 0.5, 0.68, 0.22, 1.62, "#d9cdb4"),
    box(0.8, 0.25, 0.9, 0.68, 0.1, 1.75, "#cbbd9f"),
    box(0.56, 0.8, 0.1, 0.68, h - 0.95, 1.42, trim),
    box(0.4, 0.62, 0.14, 0.68, h - 0.95, 1.42, glass),
    paint(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 10).rotateX(Math.PI / 2).translate(0, h + 0.42, 1.56), glass),
  ];
  for (const y of [1.0, h - 1.05]) for (const x of [-0.8, -0.45, -0.1]) parts.push(box(0.26, 0.85, 0.08, x, y, 1.72, glass));
  return mergeGeometries(parts);
}

function tower(w: number, h: number, wall: string, band: string) {
  const parts = [box(w, h + 2, w, 0, h / 2 - 1, 0, wall)];
  for (let y = 1.2; y < h - 0.5; y += 1.15) {
    for (let i = 0; i < 4; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / 4;
      parts.push(box(w / 6.5, 0.62, w + 0.06, x, y, 0, band), box(w + 0.06, 0.62, w / 6.5, 0, y, x, band));
    }
  }
  parts.push(box(w * 0.6, 0.6, w * 0.6, 0, h + 0.3, 0, band));
  return mergeGeometries(parts);
}

/** A block of flats for the hillsides: cheap, and there are hundreds. */
function block(wall: string, roof: string) {
  const parts = [box(2.6, 4.4, 2.6, 0, 1, 0, wall), box(2.8, 0.16, 2.8, 0, 3.2, 0, roof)];
  for (const y of [1, 2.2]) for (const x of [-0.7, 0, 0.7]) parts.push(box(0.36, 0.55, 2.66, x, y, 0, "#4b6a7c"), box(2.66, 0.55, 0.36, 0, y, x, "#4b6a7c"));
  return mergeGeometries(parts);
}

function parked(color: string) {
  const parts = [box(0.86, 0.42, 1.95, 0, 0.42, 0, color), box(0.72, 0.36, 1.0, 0, 0.8, 0.1, "#2c485a"), box(0.74, 0.07, 0.86, 0, 1.0, 0.1, color)];
  for (const x of [-0.4, 0.4]) for (const z of [-0.6, 0.6]) parts.push(paint(new THREE.CylinderGeometry(0.21, 0.21, 0.12, 10).rotateZ(Math.PI / 2).translate(x, 0.21, z), "#22262e"));
  return mergeGeometries(parts);
}

const streetTree = () => mergeGeometries([
  paint(new THREE.CylinderGeometry(0.07, 0.1, 1.5, 6).translate(0, 0.6, 0), C.bark),
  paint(new THREE.IcosahedronGeometry(0.72, 1).translate(0, 1.75, 0), "#3f8a5a"),
  paint(new THREE.IcosahedronGeometry(0.5, 1).translate(0.4, 2.15, 0.1), "#56a067"),
]);
const lampPost = () => mergeGeometries([box(0.08, 2.9, 0.08, 0, 1.2, 0, "#33434f"), box(0.62, 0.07, 0.08, 0.28, 2.62, 0, "#33434f"), box(0.26, 0.1, 0.16, 0.5, 2.56, 0, "#fff1c9")]);

export function makeCity(group: THREE.Group, put: Put, ticks: Tick[]) {
  const rnd = seeded(314);
  const spots = new Map<THREE.BufferGeometry, THREE.Matrix4[]>();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const ground = (x: number, n: number) => Math.floor(landHeight(x, n) / 0.8) * 0.8 + 0.1;
  const add = (geo: THREE.BufferGeometry, x: number, y: number, n: number, ry: number, s = 1) => {
    const list = spots.get(geo) ?? [];
    list.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, -n), q.setFromAxisAngle(up, ry), new THREE.Vector3(s, s, s)));
    spots.set(geo, list);
  };
  const free = (n: number, gap: number) => CROSSINGS.every((c) => Math.abs(n - c) > gap);

  const homes = [
    victorian("#6fb6ba", "#fffdf6", "#46606d", 4), victorian("#f5c86b", "#fffdf6", "#a4503f", 4.5), victorian("#ee8d79", "#fffdf6", "#59506f", 3.8),
    victorian("#f7efdc", "#c96a50", "#46606d", 4.7), victorian("#8fb98a", "#fffdf6", "#7a4a3c", 4.1), victorian("#c79bc0", "#fffdf6", "#59506f", 4.4), victorian("#7f98b8", "#fffdf6", "#3d4a5c", 3.9),
  ];
  const flats = [block("#f7f0e2", "#c9b9a0"), block("#f4b9a0", "#a4503f"), block("#a8cdd0", "#5b7d8a"), block("#f3d79a", "#b98a5c"), block("#d9c3d6", "#7a6a8c")];
  const towers = [tower(4, 15, "#39788a", "#a9d8da"), tower(4.4, 19, "#8fc4c6", "#e9f6f4"), tower(3.6, 12, "#e8785c", "#fbd9b4"), tower(4.2, 10, "#f7f0e2", "#7d9aa8"), tower(3.8, 22, "#2c5f74", "#8fc4c6")];
  const cars = ["#e2502e", "#3d8a8c", "#f3c14f", "#f7f0e2", "#54375c"].map(parked);
  const tree = streetTree();
  const lamp = lampPost();

  // Painted ladies shoulder to shoulder on both sides of the street
  let k = 0;
  for (let n = TOP; n < END - 2; n += 2.42) {
    if (!free(n, 2.5)) continue;
    // The Marina is open to the water on the right
    for (const side of n > -119 ? [-1] : [-1, 1]) {
      if (side > 0 && Math.abs(n - LOMBARD.n) < 8.4) continue;
      add(homes[(k * 3 + (side > 0 ? 2 : 0)) % homes.length], side * 5.6, roadY(n) - 0.1, n, side > 0 ? -Math.PI / 2 : Math.PI / 2, 1 + rnd() * 0.08);
      if (k % 4 === 1) add(tree, side * 3.05, roadY(n) - 0.1, n, rnd() * 6, 0.9);
      else if (k % 4 === 3) add(lamp, side * 2.6, roadY(n) - 0.1, n, side > 0 ? Math.PI : 0);
      else if (rnd() < 0.72) add(cars[Math.floor(rnd() * cars.length)], side * 2.25, roadY(n) - 0.1, n, side > 0 ? 0 : Math.PI);
      k++;
    }
  }
  // Blocks behind, thinning out to the hills in the west and downtown in the east
  for (let n = TOP; n < END; n += 3.6) for (let x = -52; x < 60; x += 3.7) {
    if (Math.abs(x) < 10 || !free(n, 3) || (n > -111 && x > 0) || landHeight(x, n) < 1) continue;
    if (x > 0 && x < 19 && Math.abs(n - LOMBARD.n) < 9.5) continue;
    if (x < -30 && rnd() < 0.6) continue;
    const downtown = x > 14 && x < 48 && n > -204 && n < -104;
    if (downtown) {
      if (rnd() < 0.3) add(towers[Math.floor(rnd() * towers.length)], x, ground(x, n), n, 0, 0.7 + rnd() * 0.4);
      else if (rnd() < 0.5) add(flats[Math.floor(rnd() * flats.length)], x, ground(x, n), n, 0, 1.1);
    } else if (rnd() < 0.82) add(flats[Math.floor(rnd() * flats.length)], x + rnd() * 0.5, ground(x, n), n, rnd() < 0.5 ? 0 : Math.PI / 2, 0.85 + rnd() * 0.35);
  }

  const mat = foldable(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), "standing");
  for (const [geo, all] of spots) for (let n = -215; n < END; n += 32) {
    const list = all.filter((m) => -m.elements[14] >= n && -m.elements[14] < n + 32);
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.castShadow = mesh.receiveShadow = true;
    foldableShadow(mesh, "standing");
    group.add(mesh);
  }

  // Cross streets and zebra crossings
  for (const c of CROSSINGS) {
    const y = roadY(c) - 0.02;
    const strip = new THREE.Group();
    strip.add(solid(new THREE.BoxGeometry(72, 0.5, 2.6), card("#5d6b78"), 0, -0.25, 0));
    for (const z of [-1.75, 1.75]) for (let i = -2; i <= 2; i++) strip.add(solid(new THREE.BoxGeometry(0.28, 0.02, 0.7), card(C.white), i * 0.52, 0.1, z));
    put(strip, 0, c, y);
  }

  // Landmarks
  const pyramid = new THREE.Group();
  pyramid.add(solid(new THREE.ConeGeometry(3.1, 27, 4).rotateY(Math.PI / 4).translate(0, 13.5, 0), card(C.white)));
  for (const s of [-1, 1]) pyramid.add(solid(new THREE.BoxGeometry(0.5, 7, 1).translate(s * 0.95, 15.5, 0), card("#e3e8e4")));
  put(pyramid, 25, -134);
  const sales = new THREE.Group();
  sales.add(solid(new THREE.CylinderGeometry(2.3, 2.7, 25, 18).translate(0, 12.5, 0), card("#8fc4c6")), solid(new THREE.SphereGeometry(2.3, 18, 10, 0, 6.3, 0, 1.57).scale(1, 1.3, 1).translate(0, 25, 0), card("#a9d8da")));
  for (let y = 2; y < 25; y += 1.6) sales.add(solid(new THREE.CylinderGeometry(2.62 - y * 0.012, 2.64 - y * 0.012, 0.14, 18).translate(0, y, 0), card("#e9f6f4")));
  put(sales, 34, -146);
  const coit = new THREE.Group();
  coit.add(solid(new THREE.CylinderGeometry(0.95, 1.15, 9, 14).translate(0, 4.5, 0), card("#fbeed3")), solid(new THREE.CylinderGeometry(1.15, 1.15, 0.5, 14).translate(0, 9, 0), card("#fbeed3")), solid(new THREE.CylinderGeometry(0.85, 0.85, 1.1, 14).translate(0, 9.8, 0), card("#d8b98a")));
  put(coit, 21, -122);
  const sutro = new THREE.Group();
  for (const a of [0, 2.1, 4.2]) {
    const leg = solid(new THREE.CylinderGeometry(0.16, 0.24, 17, 6), card(C.orange), Math.cos(a) * 1.1, 8.5, Math.sin(a) * 1.1);
    sutro.add(leg, solid(new THREE.CylinderGeometry(0.07, 0.12, 5, 5), card(C.white), Math.cos(a) * 1.1, 19.4, Math.sin(a) * 1.1));
  }
  for (const y of [6, 11, 16]) sutro.add(solid(new THREE.CylinderGeometry(1.35, 1.35, 0.3, 3), card(C.orange), 0, y, 0));
  put(sutro, -42, -165);

  // Lombard Street: red brick, eight tight turns, hydrangeas in between
  {
    const hill = new THREE.Group();
    const board = new THREE.Group();
    const L = 15;
    const bend = (s: number) => Math.sin(((s + L / 2) / L) * Math.PI * 8) * 2.15;
    board.add(solid(new THREE.BoxGeometry(7, 0.5, L + 0.6), card("#5d9657"), 0, -0.27, 0));
    board.add(ribbon(bend, -L / 2, L / 2, 0.72, 0.04, C.white), ribbon(bend, -L / 2, L / 2, 0.58, 0.07, "#c25a40"));
    const beds: Record<string, [number, number, number, number][]> = { "#3f8a5a": [], "#ee93ad": [], "#8fa9dc": [], "#fffdf6": [] };
    const kinds = Object.keys(beds);
    for (let s = -L / 2 + 0.2; s < L / 2; s += 0.42) for (let x = -3; x <= 3; x += 0.42) {
      let gap = 9;
      for (let d = -1; d <= 1; d += 0.1) gap = Math.min(gap, Math.hypot(x - bend(s + d), d));
      if (gap > 0.95) beds[kinds[rnd() < 0.45 ? 0 : 1 + Math.floor(rnd() * 3)]].push([x, s, 0.8 + rnd() * 0.5, rnd() * 6]);
    }
    for (const c of kinds) board.add(scatter(paint(new THREE.IcosahedronGeometry(0.27, 0).translate(0, 0.16, 0), c), beds[c]));
    const slope = 0.42;
    board.rotation.x = slope;
    hill.add(board);
    const rise = (s: number) => s * Math.sin(slope);
    for (const side of [1, 2]) for (let i = 0; i < 6; i++) {
      const s = -L / 2 + 1.3 + i * 2.5;
      const m = solid(homes[(i * 2 + (side > 0 ? 3 : 0)) % homes.length], new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 2.2 + side * 3, rise(s) - 0.5, -s * Math.cos(slope));
      m.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      m.scale.setScalar(0.9);
      hill.add(m);
    }
    // Earth under the hill
    const wedge = new THREE.Shape([new THREE.Vector2(-7.2, -5), new THREE.Vector2(7.2, -5), new THREE.Vector2(7.2, 2.75), new THREE.Vector2(-7.2, -3.35)]);
    hill.add(solid(new THREE.ExtrudeGeometry(wedge, { depth: 14, bevelEnabled: false }).translate(0, 0, -3.5).rotateY(Math.PI / 2), card("#9a8f7c")));
    const rides = [0, 1, 2].map((i) => {
      const m = solid(cars[[0, 2, 1][i]], new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
      m.scale.setScalar(0.62);
      board.add(m);
      return m;
    });
    put(hill, LOMBARD.x, LOMBARD.n, roadY(LOMBARD.n) + 1.4);
    ticks.push((t) => rides.forEach((m, i) => {
      const s = L / 2 - 0.5 - ((t * 0.7 + i * 4.8) % (L - 1));
      m.position.set(bend(s), 0.09, -s);
      m.rotation.y = Math.atan2(-(bend(s + 0.2) - bend(s - 0.2)), 0.4) + Math.PI;
    }));
  }

  // A cable car working its way across the top of the hill
  const cable = new THREE.Group();
  cable.add(solid(new THREE.BoxGeometry(3.6, 0.7, 1.25), card("#9c2f26"), 0, 0.72, 0), solid(new THREE.BoxGeometry(3.7, 0.1, 1.32), card("#f3c14f"), 0, 1.08, 0));
  for (const x of [-1.7, -0.85, 0, 0.85, 1.7]) for (const z of [-0.56, 0.56]) cable.add(solid(new THREE.BoxGeometry(0.1, 0.9, 0.1), card("#f7e6c0"), x, 1.5, z));
  cable.add(solid(new THREE.BoxGeometry(3.9, 0.14, 1.45), card("#f7e6c0"), 0, 1.98, 0), solid(new THREE.BoxGeometry(2.7, 0.26, 0.8), card("#9c2f26"), 0, 2.15, 0));
  const cableSpot = put(cable, 0, -148, roadY(-148));
  ticks.push((_, carN) => { cableSpot.position.x = -30 + Math.min(1, Math.max(0, (carN + 200) / 40)) * 60; });
}
