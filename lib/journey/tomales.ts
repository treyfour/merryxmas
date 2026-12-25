import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, card, seeded, solid, standee } from "./paper";
import { unfolded } from "./coast";
import { dog, person } from "./drawings";
import { COAST, DOG } from "./people";
import { box, paint } from "./shapes";
import type { Put, Tick } from "./scenery";

/** The yard's origin (x, n) and the height of its concrete. */
const AT = { x: 2, n: 95 };
const YARD = 1.2;

const vertexColors = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const tube = (r: number, h: number, x: number, y: number, z: number, color: string, sides = 8) =>
  paint(new THREE.CylinderGeometry(r, r, h, sides).translate(x, y, z), color);

/** Black plastic oyster crates, stacked. */
function crates(cols: number, rows: number, seed: number) {
  const r = seeded(seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let c = 0; c < cols; c++) for (let y = 0; y < rows - (c % 2); y++) {
    const x = c * 0.74 + (r() - 0.5) * 0.06;
    parts.push(box(0.68, 0.24, 0.68, x, 0.14 + y * 0.29, 0, y % 3 === 2 ? "#4b5a63" : "#2b343c"), box(0.72, 0.05, 0.72, x, 0.27 + y * 0.29, 0, "#5b6a73"));
  }
  return mergeGeometries(parts);
}

/** An open boat pulled up on the beach, bow towards +x. */
function dinghy(len: number, hull: string, inside: string, motor = false) {
  const g = new THREE.Group();
  const w = len * 0.42;
  const s = new THREE.Shape();
  s.moveTo(-len / 2, -w / 2);
  s.lineTo(len * 0.15, -w / 2);
  s.quadraticCurveTo(len * 0.42, -w * 0.4, len / 2, 0);
  s.quadraticCurveTo(len * 0.42, w * 0.4, len * 0.15, w / 2);
  s.lineTo(-len / 2, w / 2);
  const flat = (k: number, depth: number, y: number) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2).scale(k, 1, k).translate(0, y, 0);
  g.add(solid(flat(0.9, 0.3, 0), card(hull)), solid(flat(1, 0.3, 0.28), card(hull)), solid(flat(0.86, 0.03, 0.575), card(inside)));
  for (const x of [-len * 0.25, len * 0.08]) g.add(solid(new THREE.BoxGeometry(len * 0.09, 0.05, w * 0.86), card("#c9a070"), x, 0.63, 0));
  if (motor) g.add(solid(new THREE.BoxGeometry(0.34, 0.5, 0.32), card("#1f2d40"), -len / 2 - 0.1, 0.95, 0), solid(new THREE.BoxGeometry(0.14, 0.7, 0.14), card("#3b4a5c"), -len / 2 - 0.12, 0.4, 0));
  return g;
}

const shell = () => {
  const g = new THREE.SphereGeometry(0.12, 7, 5, 0, 6.3, 1.7, 1.4).scale(1.35, 0.8, 1);
  return g;
};

/** The oyster farm, laid out like the real one: shack in the middle, dock to the left, machine and cashier to the right. */
export function makeOysterFarm(group: THREE.Group, put: Put, ticks: Tick[], displayFont: string) {
  /** `right` and `front` are as you see it from the road, looking out over the bay. */
  const place = (o: THREE.Object3D, right: number, front: number, y = YARD, turn = 0) =>
    put(o, AT.x + front, AT.n + right, y, Math.PI / 2 + turn);

  // Wet concrete yard with a timber deck out over the water
  const yard = [box(18, 0.5, 7.4, 5, -0.27, 0.9, "#c3c4bb")];
  for (let x = -3; x < 14; x += 2.4) yard.push(box(0.05, 0.02, 7.2, x, -0.01, 0.9, "#a9aca5"));
  for (const z of [-1, 1.6]) yard.push(box(17.8, 0.02, 0.05, 5, -0.01, z, "#a9aca5"));
  for (let i = 0; i < 9; i++) yard.push(box(10, 0.14, 0.42, 8, -0.1, -3 - i * 0.46, i % 2 ? "#a88765" : "#b8966f"));
  for (let x = 3.6; x < 13; x += 2.2) yard.push(tube(0.13, 2.4, x, -1.2, -6.7, "#6e5440"), tube(0.13, 2.4, x, -1.2, -4.4, "#6e5440"));
  place(solid(mergeGeometries(yard), vertexColors()), 0, 0);

  // The white shack, a bit rusty round the edges
  {
    const g = new THREE.Group();
    const parts = [box(4.6, 2.1, 3, 0, 1.05, 0, "#f3f1e6"), box(4.64, 0.22, 3.04, 0, 0.11, 0, "#a9b09a"), box(0.95, 1.75, 0.1, -1.25, 0.95, 1.48, "#1f2a30"), box(0.1, 1.95, 0.14, -1.8, 1, 1.5, "#b4633c")];
    for (let x = 1.5; x < 2.3; x += 0.32) parts.push(box(0.05, 2, 0.06, x, 1.05, 1.51, "#d3d2c2"));
    for (let z = -1.3; z < 1.5; z += 0.36) parts.push(box(0.06, 2, 0.05, 2.31, 1.05, z, "#d3d2c2"));
    // Low sloping roof, two big spinning vents, a few aerials
    parts.push(paint(new THREE.BoxGeometry(5.3, 0.16, 3.7).rotateX(0.07).translate(0, 2.24, 0.05), "#dfe3df"), paint(new THREE.BoxGeometry(5.34, 0.1, 3.74).rotateX(0.07).translate(0, 2.12, 0.05), "#8d979a"));
    for (const x of [-0.45, 0.4]) parts.push(paint(new THREE.CylinderGeometry(0.2, 0.42, 0.36, 10).translate(x, 2.5, 0), "#c4ccce"), paint(new THREE.CylinderGeometry(0.36, 0.36, 0.2, 10).translate(x, 2.74, 0), "#e7ecec"), paint(new THREE.CylinderGeometry(0.14, 0.34, 0.12, 10).translate(x, 2.9, 0), "#aeb8bb"));
    for (const [x, h] of [[-2, 0.7], [1.3, 1], [2, 0.6]]) parts.push(box(0.04, h, 0.04, x, 2.3 + h / 2, -0.8, "#6d7880"));
    g.add(solid(mergeGeometries(parts), vertexColors()));
    // The sliding door, with its round badge and notices
    const door = standee(1.9, 1.95, (p) => {
      p.rect("#fbfaf3", -0.82, 0.08, 1.64, 1.78, 0.03);
      p.rect("#b9c3c7", -0.6, 0.14, 1.2, 0.78, 0.01);
      for (const x of [-0.5, -0.12, 0.26]) p.rect(C.white, x, 0.5, 0.26, 0.34, 0.01);
      p.disc("#b8402c", 0, 1.36, 0.36, undefined, 0.02);
      p.disc("#f6e3ae", 0, 1.36, 0.28, undefined, 0);
      p.puffs("#8296a0", [[-0.07, 1.36, 0.13], [0.07, 1.33, 0.12], [0.02, 1.42, 0.1]], undefined, 0.01);
      p.disc(C.white, 0.02, 1.35, 0.06, undefined, 0);
    }, { res: 150 });
    door.position.set(0.32, 0, 1.6);
    g.add(door);
    const sign = standee(3.6, 0.95, (p) => {
      p.rect(C.orange, -1.65, 0.1, 3.3, 0.72, 0.04, 0.1);
      p.text(C.white, "OYSTERS", 0, 0.46, 0.56, displayFont, 0.03);
    }, { res: 120 });
    sign.position.set(0, 2.24, 1.78);
    g.add(sign);
    place(g, -0.4, -0.9);
  }
  // Ice machines under a tin awning, and crates, crates, crates
  {
    const parts = [box(1.25, 0.95, 1.2, 0, 0.48, 0, "#5d6f7b"), box(1.3, 0.7, 1.1, 0, 1.32, 0, "#a9aca6"), box(0.5, 0.05, 0.3, 0.2, 1.4, 0.55, "#6d7880"), box(1.27, 0.3, 0.04, 0, 0.62, 0.61, "#3d4d59")];
    for (let i = 0; i < 7; i++) parts.push(box(1.0, 0.03, 0.03, 0, 1.1 + i * 0.07, 0.56, "#7d8583"));
    for (let i = 0; i < 9; i++) parts.push(paint(new THREE.BoxGeometry(0.2, 0.05, 1.7).rotateX(0.16).translate(-0.9 + i * 0.22, 2.0 + (i % 2) * 0.05, 0.1), i % 2 ? "#dfe5e6" : "#b9c4c8"));
    place(solid(mergeGeometries(parts), vertexColors()), -3.5, 0.2);
    place(solid(crates(3, 6, 1), vertexColors()), -4.6, -1.5);
    place(solid(crates(3, 4, 2), vertexColors()), 3.1, -2.2);
    place(solid(crates(2, 5, 3), vertexColors()), 11.4, -4.2);
  }

  // The dock
  {
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 44; i++) parts.push(box(2, 0.12, 0.44, 0, 0, -i * 0.48, ["#b8966f", "#a88765", "#c2a17a"][i % 3]));
    for (let i = 0; i < 10; i++) for (const x of [-1.02, 1.02]) parts.push(tube(0.13, i % 2 ? 3.2 : 2.3, x, i % 2 ? -0.35 : -0.9, -1 - i * 2.1, "#6e5440"));
    // Hand rail at the far end, white tubs and a sorting table on the way
    for (let i = 0; i < 4; i++) parts.push(box(0.07, 0.9, 0.07, -0.94, 0.5, -7.6 - i * 1.4, "#8a6b50"));
    for (const y of [0.55, 0.92]) parts.push(box(0.06, 0.06, 4.3, -0.94, y, -9.7, "#8a6b50"));
    for (const [x, z] of [[0.45, -2.4], [0.45, -3.7]]) parts.push(box(0.9, 0.42, 1, x, 0.62, z, "#eef2ef"), box(0.76, 0.05, 0.86, x, 0.84, z, "#7f97a0"), box(0.08, 0.5, 0.8, x, 0.25, z, "#6d7880"));
    for (let i = 0; i < 5; i++) parts.push(box(0.6, 0.26, 0.6, 0.55, 0.2 + (i % 2) * 0.28, -6.4 - Math.floor(i / 2) * 0.72, "#2f3a42"));
    place(solid(mergeGeometries(parts), vertexColors()), -6.1, -0.4, 1.05);
  }
  // Boats on the beach
  place(dinghy(2.9, "#e9ece6", "#8f9da0", true), -7.9, 1.6, 0.95, -0.5);
  place(dinghy(2.5, "#6fb7b1", "#a5d6cf"), -9.6, 2.7, 0.9, -0.35);
  place(dinghy(2, "#46545f", "#6b7a84"), -11.3, 3.4, 0.9, -0.2);

  // The oyster machine: up the conveyor, through the tumbler, into the crates
  {
    const g = new THREE.Group();
    const frame = [box(3.5, 0.1, 0.1, 0, 1.12, 0.62, "#8d9aa0"), box(3.5, 0.1, 0.1, 0, 1.12, -0.62, "#8d9aa0")];
    for (const x of [-1.6, 0, 1.6]) for (const z of [-0.62, 0.62]) frame.push(box(0.1, 1.15, 0.1, x, 0.55, z, "#6d7b82"));
    // Chute into a crate at the left end
    frame.push(paint(new THREE.BoxGeometry(1, 0.06, 0.8).rotateZ(0.7).translate(-2.15, 1.05, 0), "#c9d1d3"), box(0.9, 0.4, 0.9, -2.75, 0.22, 0, "#2b343c"));
    g.add(solid(mergeGeometries(frame), vertexColors()));
    const holes: THREE.BufferGeometry[] = [paint(new THREE.CylinderGeometry(0.58, 0.58, 3.1, 18, 1, true).rotateZ(Math.PI / 2), "#8fa1a8")];
    for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) {
      const a = (r / 9) * Math.PI * 2 + (i % 2) * 0.35;
      holes.push(paint(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 7).translate(0, 0.59, 0).rotateX(a).translate(-1.35 + i * 0.335, 0, 0), "#33434b"));
    }
    for (const x of [-1.5, 0, 1.5]) holes.push(paint(new THREE.CylinderGeometry(0.64, 0.64, 0.12, 18, 1, true).rotateZ(Math.PI / 2).translate(x, 0, 0), "#d9a63a"));
    const drum = solid(mergeGeometries(holes), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
    drum.position.y = 1.5;
    g.add(drum);
    // Conveyor, sloping up from the right to the mouth of the drum
    const from = new THREE.Vector3(4.3, 0.25, 0);
    const to = new THREE.Vector3(1.55, 2.35, 0);
    const len = from.distanceTo(to);
    const ramp = new THREE.Group();
    ramp.position.copy(from);
    ramp.rotation.z = Math.atan2(to.y - from.y, to.x - from.x);
    const sides = [box(len, 0.1, 0.72, len / 2, 0, 0, "#3b4a52"), box(len + 0.2, 0.22, 0.08, len / 2, 0.04, 0.42, "#eef2ef"), box(len + 0.2, 0.22, 0.08, len / 2, 0.04, -0.42, "#eef2ef")];
    ramp.add(solid(mergeGeometries(sides), vertexColors()));
    g.add(ramp, solid(new THREE.BoxGeometry(0.1, 1.9, 0.1), card("#6d7b82"), 2, 0.95, 0.4), solid(new THREE.BoxGeometry(0.1, 1.9, 0.1), card("#6d7b82"), 2, 0.95, -0.4));
    const riders = Array.from({ length: 9 }, (_, i) => {
      const o = new THREE.Group();
      o.add(solid(new THREE.BoxGeometry(0.06, 0.12, 0.7), card("#c9d1d3"), 0, 0.1, 0));
      for (let k = 0; k < 3; k++) o.add(solid(new THREE.IcosahedronGeometry(0.11, 0).scale(1.3, 0.7, 1), card(["#8b98a0", "#a7a79a", "#6f7f88"][(i + k) % 3]), 0.17 + (k % 2) * 0.03, 0.12, -0.22 + k * 0.22));
      ramp.add(o);
      return o;
    });
    const falling = Array.from({ length: 5 }, (_, i) => {
      const m = solid(new THREE.IcosahedronGeometry(0.12, 0).scale(1.3, 0.7, 1), card(i % 2 ? "#8b98a0" : "#a7a79a"));
      g.add(m);
      return m;
    });
    place(g, 6.4, -4.7);
    ticks.push((t, carN) => {
      if (carN < 40 || carN > 150) return;
      drum.rotation.x = t * 1.7;
      drum.position.y = 1.5 + Math.sin(t * 19) * 0.008;
      riders.forEach((o, i) => { o.position.x = (((i / 9) + t * 0.16) % 1) * len; });
      falling.forEach((m, i) => {
        const k = (t * 0.7 + i / 5) % 1;
        m.position.set(-1.75 - k * 1.0, 1.4 - k * k * 1.05, Math.sin(i * 2.4) * 0.25);
        m.rotation.set(k * 5 + i, k * 4, 0);
      });
    });
  }

  // Cashier's booth, and the shucking counter under a sea-green sail
  {
    const parts = [box(1.7, 2.25, 1.6, 0, 1.12, 0, "#f3f1e6"), box(1.95, 0.14, 1.9, 0, 2.3, 0, "#dfe3df"), box(0.8, 0.95, 0.06, 0.25, 1.5, 0.8, "#2a373e"), box(1.15, 0.08, 0.5, 0.25, 1.0, 0.95, "#c9a070")];
    const booth = new THREE.Group();
    booth.add(solid(mergeGeometries(parts), vertexColors()));
    const label = standee(1.7, 0.5, (p) => {
      p.rect("#fbfaf3", -0.75, 0.06, 1.5, 0.36, 0.02, 0.03);
      p.text(C.ink, "CASHIER", 0, 0.24, 0.27, displayFont, 0);
    }, { res: 170 });
    label.position.set(0.2, 0.44, 1.02);
    booth.add(label);
    place(booth, 8.1, 0.2);

    const stall = new THREE.Group();
    const wood = [box(3.6, 0.12, 0.95, 0, 0.98, 0, "#c9a070"), box(3.4, 0.85, 0.7, 0, 0.5, -0.02, "#e8ebe4"), box(3.0, 0.1, 0.62, 0, 1.08, 0.02, "#dff0f3")];
    for (let i = 0; i < 26; i++) wood.push(paint(new THREE.IcosahedronGeometry(0.1, 0).translate(-1.35 + (i % 13) * 0.225, 1.12, i > 12 ? 0.2 : -0.12), i % 3 ? "#eef8fa" : "#c5e2ea"));
    stall.add(solid(mergeGeometries(wood), vertexColors()));
    const half = shell();
    for (let i = 0; i < 12; i++) {
      const x = -1.25 + (i % 6) * 0.5;
      const z = i > 5 ? 0.22 : -0.1;
      stall.add(solid(half, card(i % 2 ? "#8b98a0" : "#b9bfb9"), x, 1.24, z), solid(new THREE.SphereGeometry(0.075, 7, 5).scale(1.3, 0.35, 1), card("#f7f3e4"), x, 1.235, z));
    }
    // Lemons, and the shucker hard at work
    for (const x of [1.45, 1.6]) stall.add(solid(new THREE.SphereGeometry(0.1, 8, 6), card("#f3cf3f"), x, 1.14, 0.3));
    const shucker = standee(1.6, 2.1, (p) => {
      person(p, { skin: "#c98d68", hair: "#2b2320", jacket: "#4b6b8a", trousers: "#f2a93a", height: 1.04 }, 0, 0.05, 1.12);
      p.poly("#f2a93a", [[-0.24, 1.08], [0.24, 1.08], [0.3, 0.3], [-0.3, 0.3]], 0.02);
      p.line("#f2a93a", [[-0.2, 1.05], [-0.13, 1.25]], 0.05, 0.01);
      p.line("#f2a93a", [[0.2, 1.05], [0.13, 1.25]], 0.05, 0.01);
    }, { res: 170 });
    shucker.position.set(-0.3, 0.12, -0.75);
    stall.add(shucker);
    const knife = new THREE.Group();
    knife.add(solid(new THREE.BoxGeometry(0.3, 0.05, 0.05), card("#d9dfe0"), -0.2, 0, 0), solid(new THREE.BoxGeometry(0.18, 0.08, 0.08), card(C.orange), 0.04, 0, 0));
    knife.position.set(0.12, 1.34, -0.34);
    stall.add(knife);
    ticks.push((t) => {
      const jab = Math.max(0, Math.sin(t * 5)) * (Math.sin(t * 0.9) > -0.3 ? 1 : 0);
      knife.position.x = 0.12 - jab * 0.12;
      knife.rotation.x = jab * 0.7;
      shucker.rotation.z = jab * 0.02;
    });
    place(stall, 11.7, 1.2);

    // The sail sags between a pole and two red posts
    const sail = new THREE.PlaneGeometry(1, 1, 14, 8);
    const pos = sail.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) + 0.5;
      const v = pos.getY(i) + 0.5;
      const pinch = 0.4 * Math.sin(Math.PI * v);
      const pinchV = 0.35 * Math.sin(Math.PI * u);
      pos.setXYZ(i, -3 + pinch + u * (6.2 - pinch * 2), 3.5 - v * 0.75 - Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * 0.35 + u * 0.35, -1.6 + pinchV + v * (4.1 - pinchV * 2));
    }
    sail.computeVertexNormals();
    const canopy = new THREE.Group();
    canopy.add(solid(sail, new THREE.MeshLambertMaterial({ color: "#8fd0cb", side: THREE.DoubleSide })));
    for (const x of [-3, 3.2]) canopy.add(solid(new THREE.BoxGeometry(0.24, 3, 0.24), card("#c4342b"), x, 1.5, 2.5));
    for (const x of [-3, 3.2]) canopy.add(solid(new THREE.CylinderGeometry(0.09, 0.09, 3.9, 6), card("#7b6450"), x, 1.95, -1.6));
    place(canopy, 11.6, 0.9);
    // A long bench out front
    const bench = [box(2.8, 0.1, 0.6, 0, 0.5, 0, "#c2a17a")];
    for (const x of [-1.2, 0, 1.2]) bench.push(box(0.12, 0.48, 0.5, x, 0.24, 0, "#9a7a58"));
    place(solid(mergeGeometries(bench), vertexColors()), 11.4, 4);
  }

  // A tray of oysters on the picnic table, and three happy customers
  {
    const table = [box(2, 0.1, 0.9, 0, 0.72, 0, "#c2a17a"), box(0.1, 0.7, 0.8, -0.75, 0.36, 0, "#9a7a58"), box(0.1, 0.7, 0.8, 0.75, 0.36, 0, "#9a7a58"), box(2, 0.08, 0.3, 0, 0.42, 0.85, "#c2a17a"), box(2, 0.08, 0.3, 0, 0.42, -0.85, "#c2a17a"), paint(new THREE.CylinderGeometry(0.44, 0.38, 0.08, 14).translate(0, 0.81, 0), "#dfe8ea")];
    const g = new THREE.Group();
    g.add(solid(mergeGeometries(table), vertexColors()));
    for (let i = 0; i < 6; i++) g.add(solid(shell(), card("#8b98a0"), Math.cos(i * 1.047) * 0.27, 0.94, Math.sin(i * 1.047) * 0.27));
    g.add(solid(new THREE.SphereGeometry(0.09, 8, 6), card("#f3cf3f"), 0, 0.9, 0));
    place(g, 1.2, 2.8, YARD, -0.2);
    const us = standee(4.4, 2.4, (p) => {
      person(p, COAST[0], -1.2, 0.05, 1.12);
      person(p, COAST[1], 0.2, 0.05, 1.12, { wave: true });
      // An oyster each
      for (const x of [-0.79, 0.76]) {
        p.puffs("#7f8e97", [[x - 0.06, x > 0 ? 1.66 : 0.63, 0.09], [x + 0.05, x > 0 ? 1.67 : 0.64, 0.1]], undefined, 0.02);
        p.disc(C.white, x, x > 0 ? 1.66 : 0.64, 0.055, undefined, 0);
      }
      dog(p, DOG, 1.4, 0.05, 1.05);
    }, { res: 190 });
    place(us, 4.9, 2.7, YARD, -0.22);
  }
  // Sandbags along the edge of the yard
  {
    const bag = new THREE.SphereGeometry(0.34, 8, 6).scale(1.35, 0.55, 0.8);
    const parts = Array.from({ length: 12 }, (_, i) => paint(bag.clone().rotateY(Math.sin(i * 3) * 0.3).translate(i * 0.56 + (i > 6 ? -3.6 : 0), i > 6 ? 0.42 : 0.12, Math.sin(i * 0.5) * 0.25), i % 2 ? "#d8c49c" : "#c9b48b"));
    place(solid(mergeGeometries(parts), vertexColors()), -4.4, 4.9, 1.0);
  }

  // Rows of floating oyster bags out in the bay
  {
    const rows = 6;
    const per = 14;
    const bag = mergeGeometries([
      box(0.95, 0.24, 0.52, 0, 0.02, 0, "#4d5a66"),
      paint(new THREE.CylinderGeometry(0.1, 0.1, 0.56, 7).rotateX(Math.PI / 2).translate(-0.34, 0.16, 0), "#20262d"),
      paint(new THREE.CylinderGeometry(0.1, 0.1, 0.56, 7).rotateX(Math.PI / 2).translate(0.34, 0.16, 0), "#20262d"),
    ]);
    const bags = new THREE.InstancedMesh(bag, vertexColors(), rows * per);
    bags.castShadow = bags.receiveShadow = true;
    bags.frustumCulled = false;
    group.add(bags);
    const rowX = (r: number) => -9 - r * 3.4;
    const start = 97;
    const buoys: THREE.Mesh[] = [];
    for (let r = 0; r < rows; r++) {
      for (const e of [0, 1]) {
        const b = solid(new THREE.SphereGeometry(0.24, 10, 8), card(r % 2 ? C.orange : C.poppy, { flat: false }));
        b.userData = { x: rowX(r), n: start - 1.2 + e * (per * 1.02 + 1.1) };
        group.add(b);
        buoys.push(b);
      }
      group.add(solid(new THREE.BoxGeometry(0.05, 0.05, per * 1.02 + 1), card("#e9dfc6"), rowX(r), 0.12, -(start - 1.2 + (per * 1.02 + 1) / 2)));
    }
    const m = new THREE.Matrix4();
    const e = new THREE.Euler();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const one = new THREE.Vector3();
    ticks.push((t, carN) => {
      if (carN < 20 || carN > 150) return;
      for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
        const n = start + i * 1.02;
        const ph = t * 1.3 + i * 0.55 + r * 0.8;
        e.set(Math.cos(ph) * 0.09, 0, Math.sin(ph) * 0.06);
        m.compose(v.set(rowX(r), 0.16 + Math.sin(ph) * 0.09, -n), q.setFromEuler(e), one.setScalar(Math.max(0.001, unfolded(n))));
        bags.setMatrixAt(r * per + i, m);
      }
      bags.instanceMatrix.needsUpdate = true;
      for (const b of buoys) b.position.set(b.userData.x, 0.2 + Math.sin(t * 1.4 + b.userData.n + b.userData.x) * 0.1, -b.userData.n);
    });
  }
  // The flat work boat, tied up at the dock with a load
  {
    const boat = new THREE.Group();
    boat.add(solid(new THREE.BoxGeometry(3.2, 0.3, 1.5), card("#d9dfdd"), 0, 0.25, 0), solid(new THREE.BoxGeometry(0.7, 0.8, 0.7), card("#3d8a8c"), 1, 0.8, 0));
    for (let i = 0; i < 4; i++) boat.add(solid(new THREE.BoxGeometry(0.5, 0.26, 0.5), card(i % 2 ? "#e8b64a" : "#2f3a42"), -1.1 + (i % 2) * 0.56, 0.54 + (i > 1 ? 0.27 : 0), 0.3 - (i > 1 ? 0.2 : 0)));
    const skipper = standee(1.5, 2, (p) => person(p, { skin: "#c98d68", hair: "#222", jacket: "#f2a93a", hood: "#f2a93a", trousers: "#f2a93a", height: 1 }, 0, 0.04, 1));
    skipper.position.set(0.15, 0.38, 0.1);
    skipper.rotation.y = 1.3;
    boat.add(skipper);
    const spot = put(boat, -7.5, 92.2, 0, 0.1);
    ticks.push((t) => { spot.position.y = Math.sin(t * 1.1) * 0.07; });
  }
}
