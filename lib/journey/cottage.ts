import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, card, seeded, solid, standee } from "./paper";
import { lamps, type Put, type Tick } from "./scenery";
import { dog, person } from "./drawings";
import { COAST, DOG } from "./people";
import { box, paint } from "./shapes";

const W = 6.6;
const D = 6;
const H = 2.7;
/** How far the ridge rises over the walls. */
const PEAK = 2.35;
export const COTTAGE = { x: -8.5, n: 411, turn: 0.62 };

const BOARD = ["#6b4433", "#5f3c2e", "#744b38", "#66402f"];
const TRIM = "#2f7d55";

/** Pine Cottage: dark boards, green trim, red door and a stovepipe up the front. Drawn from Trevor's photo. */
export function makeCottage(group: THREE.Group, put: Put, ticks: Tick[], ground: number, font: string) {
  const g = new THREE.Group();
  const painted = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const front = D / 2;
  const roofAt = (x: number) => H + PEAK * (1 - Math.abs(x) / (W / 2));

  const shell = [box(W, H, D - 0.1, 0, H / 2, -0.05, "#59382b")];
  // Upright boards, each cut to the slope of the gable
  const N = 22;
  for (let i = 0; i < N; i++) {
    const x0 = -W / 2 + (i * W) / N;
    const x1 = x0 + W / N - 0.03;
    for (const z of [front, -front - 0.1]) {
      const s = new THREE.Shape([new THREE.Vector2(x0, 0), new THREE.Vector2(x1, 0), new THREE.Vector2(x1, roofAt(x1)), new THREE.Vector2(x0, roofAt(x0))]);
      shell.push(paint(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }).translate(0, 0, z), BOARD[(i * 3) % 4]));
    }
  }
  // Roof, with green boards along its front edge
  const slope = Math.atan2(PEAK, W / 2);
  const run = Math.hypot(PEAK, W / 2) + 0.55;
  for (const s of [-1, 1]) {
    const lay = (geo: THREE.BufferGeometry, lift: number, z: number, color: string) =>
      paint(geo.translate(s * (run / 2), lift, z).rotateZ(-s * slope).translate(0, H + PEAK, 0), color);
    for (let i = 0; i < 6; i++) {
      const w = run / 6;
      shell.push(paint(new THREE.BoxGeometry(w + 0.06, 0.12, D + 1.1).translate(s * (i + 0.5) * w, i % 2 ? 0.1 : 0.14, 0.1).rotateZ(-s * slope).translate(0, H + PEAK, 0), i % 2 ? "#4b5560" : "#566270"));
    }
    shell.push(lay(new THREE.BoxGeometry(run, 0.24, 0.12), 0.04, front + 0.66, TRIM));
  }
  // The little porch on the left, with its own shingled roof
  const porch = new THREE.BoxGeometry(2.9, 0.12, 1.7).rotateX(0.32);
  shell.push(paint(porch.translate(-2.15, 2.62, front + 0.85), "#b98474"));
  for (let i = 0; i < 4; i++) shell.push(paint(new THREE.BoxGeometry(2.9, 0.03, 0.07).translate(0, 0.08, -0.6 + i * 0.4).rotateX(0.32).translate(-2.15, 2.62, front + 0.85), "#9d6a5d"));
  shell.push(box(2.96, 0.16, 0.1, -2.15, 2.34, front + 1.66, TRIM));
  for (const x of [-3.45, -0.85]) shell.push(box(0.15, 2.3, 0.15, x, 1.15, front + 1.55, "#4d3126"));
  // Brick step, red door, green frame
  shell.push(box(2.9, 0.16, 1.9, -2.15, 0.06, front + 0.95, "#a5583f"), box(3.3, 0.08, 1.2, -2.15, 0.02, front + 2.3, "#b86a4c"));
  shell.push(box(1.24, 2.2, 0.1, -1.55, 1.1, front + 0.12, TRIM), box(1, 2.04, 0.12, -1.55, 1.06, front + 0.15, "#d02c36"));
  for (const [dx, y, h] of [[-0.24, 1.6, 0.6], [0.24, 1.6, 0.6], [-0.24, 0.7, 0.8], [0.24, 0.7, 0.8]]) shell.push(box(0.34, h, 0.05, -1.55 + dx, y, front + 0.21, "#b32430"));
  // Window frames: a small one on the porch and the wide one on the right
  shell.push(box(1.1, 1.1, 0.1, -2.75, 1.6, front + 0.12, TRIM), box(2.7, 1.66, 0.12, 1.75, 1.5, front + 0.12, TRIM));
  // Stovepipe straight up the front
  const steel = (r: number, h: number, y: number, c: string) => paint(new THREE.CylinderGeometry(r, r, h, 10).translate(-0.35, y, front + 0.42), c);
  shell.push(steel(0.13, 5.9, 3.1, "#c3ccd2"), steel(0.16, 0.12, 2, "#8f9aa2"), steel(0.16, 0.12, 4, "#8f9aa2"), steel(0.24, 0.24, 6.1, "#59626b"), steel(0.3, 0.07, 6.27, "#39424b"));
  g.add(solid(mergeGeometries(shell), painted()));

  const pane = (w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lamps.window);
    m.position.set(x, y, z);
    g.add(m);
  };
  pane(0.86, 0.86, -2.75, 1.6, front + 0.18);
  pane(1.4, 1.4, 1.75, 1.5, front + 0.19);
  for (const x of [0.76, 2.74]) pane(0.42, 1.4, x, 1.5, front + 0.19);
  // Blinds in the middle pane
  for (let i = 0; i < 7; i++) g.add(solid(new THREE.BoxGeometry(1.4, 0.03, 0.02), card("#c69a5b"), 1.75, 0.95 + i * 0.18, front + 0.21));
  // The film is on: the light in one side pane flickers blue
  const film = new THREE.MeshBasicMaterial({ color: "#8fc0ff" });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.4), film);
  screen.position.set(2.74, 1.5, front + 0.22);
  g.add(screen);
  const sign = standee(2, 0.62, (p) => {
    p.poly("#e4ebe2", [[-0.92, 0.04], [0.92, 0.04], [0.92, 0.56], [-0.92, 0.56]], 0.03);
    p.text("#2f4a3c", "Pine Cottage", 0, 0.29, 0.25, font, 0);
  }, { res: 190 });
  sign.position.set(1.75, 2.62, front + 0.2);
  g.add(sign);

  // Christmas lights up and over the gable
  const colors = ["#ffcf6b", "#ff7a5c", "#7fd0c4", "#ffcf6b", "#f29ab0"];
  const lit: THREE.Mesh[] = [];
  const bulb = (x: number, y: number, z: number, r: number, i: number, to: THREE.Object3D) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshLambertMaterial({ color: colors[i % 5], emissive: colors[i % 5], emissiveIntensity: 0.8 }));
    m.position.set(x, y, z);
    to.add(m);
    return m;
  };
  for (let i = 0; i <= 20; i++) {
    const x = -W / 2 - 0.35 + (i / 20) * (W + 0.7);
    lit.push(bulb(x, roofAt(x) - 0.12 - (i % 2) * 0.08, front + 0.76, 0.085, i, g));
  }

  // Ferns inside a ring of stones under the big window
  const rnd = seeded(12);
  const bed: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * (i / 14);
    bed.push(paint(new THREE.IcosahedronGeometry(0.2 + rnd() * 0.1, 0).scale(1.2, 0.8, 1).translate(1.9 - Math.cos(a) * 2.2, 0.08, front + 0.35 + Math.sin(a) * 1.25), i % 2 ? "#b9b3a4" : "#a39c8f"));
  }
  for (const [x, z, s] of [[0.5, 0.75, 1], [1.6, 0.95, 0.8], [2.6, 0.85, 1.25], [3.4, 0.7, 1], [-3.8, 1.2, 1.3], [-4.2, 0.4, 1.1]])
    for (let i = 0; i < 9; i++) bed.push(paint(new THREE.ConeGeometry(0.1, 1.05, 3).translate(0, 0.5, 0).rotateZ(-0.75 - (i % 3) * 0.16).rotateY((i / 9) * Math.PI * 2).scale(s, s, s).translate(x, 0.05, front + z), i % 2 ? "#5fa35d" : "#4a8d54"));
  g.add(solid(mergeGeometries(bed), painted()));

  // A Christmas tree out front, and three who made it
  const tree = [paint(new THREE.CylinderGeometry(0.09, 0.11, 0.4, 7).translate(0, 0.2, 0), C.bark)];
  for (let i = 0; i < 4; i++) tree.push(paint(new THREE.ConeGeometry(0.78 - i * 0.16, 0.85, 9).translate(0, 0.7 + i * 0.45, 0), ["#2c6a4d", "#357a57", "#418a62", "#4c9a6d"][i]));
  const fir = new THREE.Group();
  fir.add(solid(mergeGeometries(tree), painted()));
  for (let i = 0; i < 16; i++) {
    const y = 0.5 + i * 0.12;
    const r = 0.72 * (1 - (y - 0.3) / 2.4);
    bulb(Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r, 0.07, i, fir);
  }
  fir.add(solid(new THREE.OctahedronGeometry(0.18), new THREE.MeshLambertMaterial({ color: "#ffd25e", emissive: "#ffb52e", emissiveIntensity: 0.9 }), 0, 2.56, 0));
  fir.position.set(4.5, 0, front + 1.6);
  g.add(fir);
  const us = standee(4.6, 2.4, (p) => {
    person(p, COAST[0], -1.1, 0.05, 1.12, { wave: true });
    person(p, COAST[1], 0.35, 0.05, 1.12, { wave: true });
    dog(p, DOG, 1.55, 0.05, 1.05);
  }, { res: 170 });
  us.position.set(0.7, 0, front + 2.9);
  g.add(us);

  // Smoke from the stovepipe
  const puffs = Array.from({ length: 8 }, () => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), card("#cfd3e6"));
    g.add(m);
    return m;
  });

  // Light spilling out over the step and the grass
  const fire = new THREE.PointLight("#ffb163", 0, 13, 0.9);
  fire.position.set(0.6, 2.4, front + 3.8);
  g.add(fire);

  const hinge = put(g, COTTAGE.x, COTTAGE.n, ground + 0.15, COTTAGE.turn);
  ticks.push((t, carN, p) => {
    const near = carN > 380 && carN < 1000 && p < 9.5;
    fire.intensity = near ? lamps.window.emissiveIntensity * (15 + Math.sin(t * 9) * 1.4 + Math.sin(t * 23)) : 0;
    screen.visible = near && lamps.window.emissiveIntensity > 0.3;
    if (!near) return;
    film.color.setHSL(0.58 + Math.sin(t * 1.7) * 0.05, 0.75, 0.62 + Math.sin(t * 5.1) * 0.09 + Math.sin(t * 12.7) * 0.05);
    lit.forEach((m, i) => { (m.material as THREE.MeshLambertMaterial).emissiveIntensity = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.9); });
    puffs.forEach((m, i) => {
      const k = (t * 0.13 + i / puffs.length) % 1;
      m.position.set(-0.35 + k * 4 + Math.sin(t + i) * 0.1, 6.5 + k * 6, front + 0.42);
      m.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * Math.min(1, k * 1.05)) * (0.5 + k)));
      m.visible = hinge.visible;
    });
  });
}
