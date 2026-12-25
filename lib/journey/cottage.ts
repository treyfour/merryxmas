import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, card, solid, standee } from "./paper";
import { lamps, type Put, type Tick } from "./scenery";
import { dog, person } from "./drawings";
import { COAST, DOG } from "./people";
import { box, paint } from "./shapes";

const W = 8.4;
const D = 4.8;
const H = 3;
export const COTTAGE = { x: -9, n: 437, turn: 0.62 };

/** The cottage on the bluff: every window lit, smoke from the chimney, us on the deck. */
export function makeCottage(group: THREE.Group, put: Put, ticks: Tick[], ground: number) {
  const g = new THREE.Group();
  const painted = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const add = (o: THREE.Object3D, x = 0, y = 0, z = 0, ry = 0) => {
    o.position.set(x, y, z);
    o.rotation.y = ry;
    g.add(o);
    return o;
  };

  // Shell: floorboards, warm panelled walls inside, dark shingles outside
  const shell = [box(W + 0.4, 0.3, D + 0.4, 0, -0.13, 0, "#8f7b66")];
  for (let i = 0; i < 14; i++) shell.push(box(W / 14 - 0.03, 0.06, D, -W / 2 + (i + 0.5) * (W / 14), 0.05, 0, i % 2 ? "#c08a58" : "#b57f4f"));
  for (let i = 0; i < 14; i++) shell.push(box(W / 14 - 0.03, H, 0.08, -W / 2 + (i + 0.5) * (W / 14), H / 2, -D / 2 + 0.05, i % 2 ? "#eec48c" : "#e7b97e"));
  shell.push(box(W, H, 0.1, 0, H / 2, -D / 2 - 0.05, "#7c6856"));
  for (const s of [-1, 1]) {
    shell.push(box(0.1, H, D, s * (W / 2 - 0.05), H / 2, 0, "#e0ae74"), box(0.1, H, D, s * (W / 2 + 0.05), H / 2, 0, "#7c6856"));
    const tri = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, 1.75)]);
    shell.push(paint(new THREE.ExtrudeGeometry(tri, { depth: 0.18, bevelEnabled: false }).rotateY(Math.PI / 2).translate(s * W / 2 - 0.09, H, 0), "#7c6856"));
  }
  // Rafters
  for (let x = -3.2; x <= 3.3; x += 1.6) shell.push(box(0.16, 0.2, D, x, H - 0.05, 0, "#8a5a38"));
  shell.push(box(W + 1.6, 0.16, 2.4, 0, -0.12, D / 2 + 1.2, "#a88765"));
  for (let i = 0; i < 6; i++) shell.push(box(W + 1.6, 0.02, 0.04, 0, -0.03, D / 2 + 0.3 + i * 0.4, "#84664a"));
  // Stone chimney
  shell.push(box(1.2, 3.2, 0.9, -0.6, H + 1.1, -0.9, "#9b9a94"), box(1.35, 0.2, 1.05, -0.6, H + 2.7, -0.9, "#c4c0b4"));
  g.add(solid(mergeGeometries(shell), painted()));

  // Shingled roof
  const lid = new THREE.Group();
  lid.position.set(0, H, -D / 2);
  const slope = Math.hypot(D / 2, 1.75) + 0.5;
  const a = Math.atan2(1.75, D / 2);
  const roof: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    roof.push(paint(new THREE.BoxGeometry(W + 0.9, 0.12, slope / 6 + 0.08).translate(0, i % 2 ? 0.05 : 0, slope / 2 - (i + 0.5) * (slope / 6)).rotateX(s * a).translate(0, 1.75 - (slope / 2) * Math.sin(a) + 0.12, D / 2 + s * (slope / 2) * Math.cos(a)), i % 2 ? "#59606f" : "#4d5464"));
  }
  lid.add(solid(mergeGeometries(roof), painted()));
  g.add(lid);
  const eaves: THREE.Mesh[] = [];
  const colors = ["#ffcf6b", "#ff7a5c", "#7fd0c4", "#ffcf6b", "#f29ab0"];
  for (let i = 0; i <= 18; i++) {
    const m = solid(new THREE.SphereGeometry(0.085, 8, 6), new THREE.MeshLambertMaterial({ color: colors[i % 5], emissive: colors[i % 5], emissiveIntensity: 0.4 }), -W / 2 - 0.3 + (i / 18) * (W + 0.6), -0.34 - Math.abs(Math.sin((i / 18) * Math.PI * 4)) * 0.12, D + 0.44);
    m.castShadow = false;
    lid.add(m);
    eaves.push(m);
  }

  // Front wall, in two halves
  for (const s of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.position.set((s * W) / 2, 0, D / 2 + 0.06);
    const inner = -s * (W / 4);
    const parts = [box(W / 2, H, 0.1, inner, H / 2, 0.04, "#8a7460"), box(W / 2, H, 0.05, inner, H / 2, -0.04, "#e7b97e")];
    for (let y = 0.35; y < H; y += 0.36) parts.push(box(W / 2, 0.035, 0.03, inner, y, 0.1, "#6b5848"));
    if (s > 0) parts.push(box(1.1, 2.15, 0.1, -s * 3.2, 1.08, 0.08, C.white), box(0.92, 2.02, 0.14, -s * 3.2, 1.02, 0.08, "#a5402f"));
    leaf.add(solid(mergeGeometries(parts), painted()));
    for (const x of s > 0 ? [-1.4] : [1.1, 2.9]) {
      leaf.add(solid(new THREE.BoxGeometry(1.2, 1.35, 0.12), card(C.white), x, 1.65, 0.06));
      for (const [dx, dy] of [[-0.27, -0.3], [0.27, -0.3], [-0.27, 0.3], [0.27, 0.3]]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.54), lamps.window);
        m.position.set(x + dx, 1.65 + dy, 0.13);
        leaf.add(m);
      }
    }
    if (s > 0) {
      const wreath = solid(new THREE.TorusGeometry(0.24, 0.085, 7, 14), card("#2f7a52"), -3.2, 1.55, 0.2);
      leaf.add(wreath, solid(new THREE.SphereGeometry(0.08, 8, 6), card(C.poppy), -3.2, 1.31, 0.28));
    }
    g.add(leaf);
  }

  // The film is on: one window flickers blue
  const film = new THREE.MeshBasicMaterial({ color: "#8fc0ff" });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.14), film);
  screen.position.set(-3.1, 1.65, D / 2 + 0.2);
  g.add(screen);
  for (const [w, h] of [[0.06, 1.14], [1.02, 0.06]]) g.add(solid(new THREE.BoxGeometry(w, h, 0.03), card(C.white), -3.1, 1.65, D / 2 + 0.215));

  // A tree on the deck, and three who made it
  const tree = [paint(new THREE.CylinderGeometry(0.09, 0.11, 0.4, 7).translate(0, 0.2, 0), C.bark)];
  for (let i = 0; i < 4; i++) tree.push(paint(new THREE.ConeGeometry(0.78 - i * 0.16, 0.85, 9).translate(0, 0.7 + i * 0.45, 0), ["#2c6a4d", "#357a57", "#418a62", "#4c9a6d"][i]));
  const fir = new THREE.Group();
  fir.add(solid(mergeGeometries(tree), painted()));
  for (let i = 0; i < 16; i++) {
    const y = 0.5 + i * 0.12;
    const r = 0.72 * (1 - (y - 0.3) / 2.4);
    const m = solid(new THREE.SphereGeometry(0.07, 7, 5), new THREE.MeshLambertMaterial({ color: colors[i % 5], emissive: colors[i % 5], emissiveIntensity: 0.9 }), Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r);
    m.castShadow = false;
    fir.add(m);
  }
  fir.add(solid(new THREE.OctahedronGeometry(0.18), new THREE.MeshLambertMaterial({ color: "#ffd25e", emissive: "#ffb52e", emissiveIntensity: 0.9 }), 0, 2.56, 0));
  add(fir, 4.1, 0, 3.6);
  const us = standee(4.6, 2.4, (p) => {
    person(p, COAST[0], -1.1, 0.05, 1.12, { wave: true });
    person(p, COAST[1], 0.35, 0.05, 1.12, { wave: true });
    dog(p, DOG, 1.55, 0.05, 1.05);
  }, { res: 170 });
  add(us, -0.7, 0, 4.1);

  // Smoke from the chimney
  const puffs = Array.from({ length: 8 }, () => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), card("#cfd3e6"));
    g.add(m);
    return m;
  });

  // Light spilling out over the deck and the grass
  const fire = new THREE.PointLight("#ffb163", 0, 13, 0.9);
  fire.position.set(0.4, 2.4, 6);
  g.add(fire);

  const hinge = put(g, COTTAGE.x, COTTAGE.n, ground + 0.25, COTTAGE.turn);
  ticks.push((t, carN) => {
    const near = carN > 380 && carN < 1000;
    fire.intensity = near ? lamps.window.emissiveIntensity * (17 + Math.sin(t * 9) * 1.4 + Math.sin(t * 23)) : 0;
    screen.visible = near;
    if (!near) return;
    film.color.setHSL(0.58 + Math.sin(t * 1.7) * 0.05, 0.75, 0.62 + Math.sin(t * 5.1) * 0.09 + Math.sin(t * 12.7) * 0.05);
    eaves.forEach((m, i) => { (m.material as THREE.MeshLambertMaterial).emissiveIntensity = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.9); });
    puffs.forEach((m, i) => {
      const k = (t * 0.13 + i / puffs.length) % 1;
      m.position.set(-0.6 + k * 4.2 + Math.sin(t + i) * 0.1, H + 2.9 + k * 6.5, -0.9);
      m.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * Math.min(1, k * 1.05)) * (0.6 + k)));
      m.visible = hinge.visible;
    });
  });
}
