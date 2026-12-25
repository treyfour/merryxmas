import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, card, clamp, smooth, solid, standee } from "./paper";
import { lamps, type Put, type Tick } from "./scenery";
import { dog, person } from "./drawings";
import { DOG, HOME } from "./people";
import { box, paint } from "./shapes";

const W = 8.4;
const D = 4.8;
const H = 3;
export const COTTAGE = { x: -9, n: 437, turn: 0.62 };

/** Tonight's film: a small car, a long coast road, snow. */
function makeMovie() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 144;
  const g = c.getContext("2d")!;
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  let shown = -1;
  const hills = (color: string, base: number, amp: number, k: number, off: number) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, 144);
    for (let x = 0; x <= 256; x += 8) g.lineTo(x, base + Math.sin((x + off) * k) * amp + Math.sin((x + off) * k * 2.3) * amp * 0.4);
    g.lineTo(256, 144);
    g.fill();
  };
  const update = (t: number) => {
    const frame = Math.floor(t * 12);
    if (frame === shown) return;
    shown = frame;
    const s = frame / 12;
    g.fillStyle = "#3d6fa8";
    g.fillRect(0, 0, 256, 144);
    g.fillStyle = "#ffe9b0";
    g.beginPath();
    g.arc(188, 42, 20, 0, 7);
    g.fill();
    hills("#5f93bd", 86, 14, 0.02, s * 8);
    hills("#dfeef5", 106, 9, 0.028, s * 22);
    hills("#ffffff", 124, 3, 0.04, s * 60);
    const y = 113 + Math.sin(s * 9) * 1.2;
    g.fillStyle = "#e2502e";
    g.beginPath();
    g.roundRect(92, y - 12, 62, 17, 5);
    g.roundRect(104, y - 24, 36, 16, 5);
    g.fill();
    g.fillStyle = "#cfe9f2";
    g.fillRect(109, y - 20, 12, 9);
    g.fillRect(124, y - 20, 12, 9);
    // A tree on the roof, naturally
    g.fillStyle = "#2c6a4d";
    g.beginPath();
    g.moveTo(98, y - 27);
    g.lineTo(150, y - 37);
    g.lineTo(150, y - 23);
    g.fill();
    g.fillStyle = "#15161a";
    for (const x of [106, 141]) {
      g.beginPath();
      g.arc(x, y + 5, 7, 0, 7);
      g.fill();
    }
    g.fillStyle = "#fff";
    for (let i = 0; i < 34; i++) {
      const x = i * 61 - s * 26 * (1 + (i % 3));
      g.fillRect(((x % 256) + 256) % 256, (i * 37 + s * 24 * (1 + (i % 2))) % 144, 2.5, 2.5);
    }
    map.needsUpdate = true;
  };
  return { map, update };
}

function flame(color: string, w: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(w * 0.7, 0, w * 0.62, h * 0.4, w * 0.2, h * 0.62);
  s.quadraticCurveTo(w * 0.12, h * 0.8, w * 0.06, h);
  s.quadraticCurveTo(-w * 0.2, h * 0.75, -w * 0.32, h * 0.5);
  s.bezierCurveTo(-w * 0.68, h * 0.3, -w * 0.6, 0, 0, 0);
  return new THREE.Mesh(new THREE.ShapeGeometry(s, 8), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false }));
}

/** The cottage on the bluff. Its front opens like a doll's house when we pull up. */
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

  // The roof is a lid: it tips back a little as the front swings open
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

  // Front wall in two halves, hinged at the corners
  const leaves = [-1, 1].map((s) => {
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
    return { leaf, s };
  });

  // Fireplace in the middle of the back wall
  const stones: THREE.BufferGeometry[] = [box(2.3, H, 0.5, 0, H / 2, 0, "#a3a09a"), box(1.35, 1.15, 0.08, 0, 0.72, 0.25, "#2a1d1a"), box(2.7, 0.14, 0.72, 0, 1.55, 0.08, "#8a5a38"), box(2.5, 0.12, 0.95, 0, 0.12, 0.3, "#8b8a86")];
  for (let r = 0; r < 7; r++) for (let i = 0; i < 5; i++) {
    const x = -0.95 + i * 0.47 + (r % 2) * 0.12;
    const y = 0.28 + r * 0.42;
    if (Math.abs(x) < 0.8 && y < 1.4) continue;
    if (x < 1.1) stones.push(box(0.4, 0.32, 0.06, x, y, 0.26, ["#b7b2a6", "#94938f", "#c2b8a4"][(r + i) % 3]));
  }
  for (const [x, r] of [[-0.25, 0.25], [0.25, -0.2], [0, 0]]) stones.push(paint(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 7).rotateZ(Math.PI / 2 + r).translate(x, 0.3 + Math.abs(x) * 0.2, 0.42), "#6b452c"));
  const hearth = new THREE.Group();
  hearth.add(solid(mergeGeometries(stones), painted()));
  const flames = [flame("#e8472a", 0.95, 0.95), flame("#ff8a2e", 0.7, 0.75), flame("#ffd25e", 0.42, 0.5)];
  flames.forEach((f, i) => { f.position.set(0, 0.32, 0.38 + i * 0.04); hearth.add(f); });
  // Three stockings: one is very small
  const stocking = (color: string, s: number, x: number) => {
    const m = standee(0.7, 0.8, (p) => {
      p.poly(color, [[-0.12, 0.7], [0.12, 0.7], [0.12, 0.3], [0.3, 0.2], [0.24, 0.06], [-0.1, 0.1], [-0.12, 0.3]], 0.02);
      p.rect(C.white, -0.16, 0.6, 0.32, 0.12, 0.02);
    }, { res: 160 });
    m.scale.setScalar(s);
    m.position.set(x, 1.52 - 0.72 * s, 0.5);
    hearth.add(m);
  };
  stocking("#c4342b", 0.8, -0.95);
  stocking("#3f8f95", 0.8, 0.8);
  stocking("#d9a63a", 0.5, 1.12);
  hearth.add(solid(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8), card(C.white), -0.7, 1.77, 0.2), solid(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 8), card(C.white), -0.45, 1.83, 0.2));
  add(hearth, -0.6, 0.08, -D / 2 + 0.36);

  // The film, on a big screen turned so everyone can see it
  const movie = makeMovie();
  const tv = new THREE.Group();
  tv.add(solid(new THREE.BoxGeometry(2.2, 0.5, 0.5), card("#8a5a38"), 0, 0.3, 0), solid(new THREE.BoxGeometry(2.3, 1.36, 0.08), card("#1c222b"), 0, 1.3, 0));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.2), new THREE.MeshBasicMaterial({ map: movie.map, fog: false }));
  screen.position.set(0, 1.3, 0.05);
  tv.add(screen);
  add(tv, -2.75, 0.08, -0.75, 0.5);

  // Sofa, with everybody on it
  const sofa = new THREE.Group();
  const red = "#3d7f86";
  const seat = [box(3.3, 0.42, 1, 0, 0.36, 0, red), box(3.3, 1.05, 0.3, 0, 0.78, -0.5, "#357077"), box(0.32, 0.8, 1.05, -1.7, 0.5, 0, "#357077"), box(0.32, 0.8, 1.05, 1.7, 0.5, 0, "#357077")];
  for (const x of [-1.05, 0, 1.05]) seat.push(box(1, 0.16, 0.92, x, 0.62, 0.06, "#4a939a"));
  sofa.add(solid(mergeGeometries(seat), painted()));
  const us = standee(3.6, 2, (p) => {
    // Only the top halves show; the blanket covers the rest
    person(p, HOME[0], -0.85, -0.05, 1);
    person(p, HOME[1], 0.2, -0.05, 1);
    p.poly("#c4342b", [[-1.35, 0.1], [-1.3, 0.7], [-0.6, 0.78], [0.1, 0.7], [0.72, 0.74], [0.78, 0.1]], 0.04);
    for (const y of [0.24, 0.42, 0.6]) p.line("#f6e3ae", [[-1.32, y], [0.76, y]], 0.035, 0);
    for (const x of [-1.0, -0.6, -0.2, 0.2, 0.55]) p.line("#f6e3ae", [[x, 0.12], [x, 0.7]], 0.035, 0);
    // Popcorn to share
    p.poly(C.white, [[-0.5, 0.62], [-0.12, 0.62], [-0.06, 0.95], [-0.56, 0.95]], 0.03);
    for (const x of [-0.46, -0.31, -0.16]) p.line(C.poppy, [[x, 0.64], [x * 1.05, 0.93]], 0.045, 0);
    p.puffs("#ffe9a8", [[-0.48, 0.98, 0.08], [-0.36, 1.03, 0.09], [-0.24, 1.02, 0.09], [-0.13, 0.98, 0.08]], undefined, 0.02);
    dog(p, DOG, 1.2, 0.36, 0.92);
  }, { res: 190 });
  us.position.set(0, 0.32, 0.36);
  sofa.add(us);
  sofa.scale.setScalar(1.14);
  add(sofa, 1.9, 0.08, 0.75, -0.3);
  add(solid(new THREE.CylinderGeometry(1.9, 1.9, 0.04, 28).scale(1.3, 1, 0.75), card("#efe0c4")), -0.3, 0.11, 0.9);

  // Tree in the corner
  const tree = [paint(new THREE.CylinderGeometry(0.09, 0.11, 0.4, 7).translate(0, 0.2, 0), C.bark)];
  for (let i = 0; i < 4; i++) tree.push(paint(new THREE.ConeGeometry(0.78 - i * 0.16, 0.85, 9).translate(0, 0.7 + i * 0.45, 0), ["#2c6a4d", "#357a57", "#418a62", "#4c9a6d"][i]));
  const fir = new THREE.Group();
  fir.add(solid(mergeGeometries(tree), painted()));
  for (let i = 0; i < 16; i++) {
    const y = 0.5 + i * 0.12;
    const r = 0.72 * (1 - (y - 0.3) / 2.4);
    const m = solid(new THREE.SphereGeometry(0.06, 7, 5), new THREE.MeshLambertMaterial({ color: colors[i % 5], emissive: colors[i % 5], emissiveIntensity: 0.8 }), Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r);
    m.castShadow = false;
    fir.add(m);
  }
  fir.add(solid(new THREE.OctahedronGeometry(0.16), new THREE.MeshLambertMaterial({ color: "#ffd25e", emissive: "#ffb52e", emissiveIntensity: 0.8 }), 0, 2.56, 0));
  add(fir, 3.35, 0.08, -1.6);

  // Smoke from the chimney
  const puffs = Array.from({ length: 5 }, () => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), card("#cfd3e6"));
    g.add(m);
    return m;
  });

  const fire = new THREE.PointLight("#ffb163", 0, 13, 1.2);
  fire.position.set(-0.4, 1.9, 1.0);
  const flicker = new THREE.PointLight("#8fc0ff", 0, 6, 1.5);
  flicker.position.set(-1.5, 1.5, 0.9);
  g.add(fire, flicker);

  const hinge = put(g, COTTAGE.x, COTTAGE.n, ground + 0.25, COTTAGE.turn);
  ticks.push((t, carN) => {
    const near = carN > 380 && carN < 1000;
    const open = near ? smooth(423, 430.4, carN) : 0;
    const wobble = open * (1 - open) * Math.sin(open * 9) * 0.35;
    for (const { leaf, s } of leaves) leaf.rotation.y = s * clamp(open + wobble, 0, 1.1) * 2.15;
    lid.rotation.x = -open * 0.2;
    fire.intensity = open * (15 + Math.sin(t * 9) * 1.6 + Math.sin(t * 23) * 1.1);
    flicker.intensity = open * (4 + Math.sin(t * 3.1) * 1.4 + Math.sin(t * 7.7));
    if (!near) return;
    movie.update(t);
    flames.forEach((f, i) => {
      f.scale.set(1 + Math.sin(t * 8 + i * 2) * 0.1, 1 + Math.sin(t * 11 + i * 1.7) * 0.16, 1);
      f.rotation.z = Math.sin(t * 6 + i) * 0.07;
    });
    eaves.forEach((m, i) => { (m.material as THREE.MeshLambertMaterial).emissiveIntensity = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.9); });
    puffs.forEach((m, i) => {
      const k = (t * 0.13 + i / puffs.length) % 1;
      m.position.set(-0.6 + k * 1.9 + Math.sin(t + i) * 0.1, H + 2.9 + k * 3, -0.9);
      m.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * Math.min(1, k * 1.05)) * (0.6 + k)));
      m.visible = hinge.visible;
    });
  });
}
