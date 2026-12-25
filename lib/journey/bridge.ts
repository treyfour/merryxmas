import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, card, smooth, solid, standee } from "./paper";
import { roadY, unfolded } from "./coast";
import { gull, sun, swell, tower } from "./drawings";
import type { Put, Tick } from "./scenery";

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

/** The bridge, set like a pop-up page seen from the side: sun, fog, bridge, waves, one sheet behind the other. */
export function makeBridge(group: THREE.Group, put: Put, ticks: Tick[]) {
  put(goldenGate(), 0, 0, 0);
  const layers: { o: THREE.Object3D; move: (t: number, k: number) => void }[] = [];
  const layer = (o: THREE.Object3D, move: (t: number, k: number) => void) => {
    o.rotation.y = Math.PI / 2;
    group.add(o);
    layers.push({ o, move });
  };

  const disc = standee(26, 26, (p) => sun(p, 0, 13, 12, ["#fbd58c", "#fbe3ae", "#fdefcf"]), { res: 30 });
  layer(disc, (_, k) => disc.position.set(-62, -26 + k * 27, 17));

  // Headlands behind the bridge, and the city peeking over the near shore
  const hills = standee(78, 13, (p) => {
    p.puffs("#8fb7a5", [[-37, 3, 3], [-31, 4, 4], [-24, 3, 4], [-17, 1.5, 3]], 0.2, 0.12);
    p.poly("#8fb7a5", [[13, 0], [19, 4], [25, 8.6], [30, 11], [36, 10.4], [38, 7], [38, 0]], 0.12);
    p.poly("#6da08d", [[20, 0], [25, 3.4], [30, 6], [35, 7.4], [38, 6], [38, 0]], 0.12);
  }, { res: 26 });
  layer(hills, (_, k) => hills.position.set(-44, -14 + k * 14, 11));
  const town = standee(24, 12, (p) => {
    ([[-10.4, 2, 7.4, "#e8785c"], [-8, 2.2, 9, "#39788a"], [-3, 2, 7, "#f4b9a0"], [-0.8, 1.9, 5.4, "#8fc4c6"], [1.4, 2, 4, "#f3c14f"]] as const).forEach(([x, w, h, c], i) => tower(p, x, w, h, c, 40 + i));
    p.poly(C.white, [[-6.4, 0], [-4.4, 0], [-5.4, 11.4]], 0.08);
    for (let i = 0; i < 9; i++) p.poly(["#ee8d79", "#f7efdc", "#6fb6ba", "#f5c86b"][i % 4], [[-11 + i * 2, 0], [-9.2 + i * 2, 0], [-9.2 + i * 2, 2.2 - i * 0.12], [-10.1 + i * 2, 3.3 - i * 0.12], [-11 + i * 2, 2.2 - i * 0.12]], 0.1);
  }, { res: 48 });
  layer(town, (_, k) => town.position.set(-9, -10 + k * 14.5, 33));

  // Fog slides past the towers on its own sheets
  const bank = (w: number, seed: number, color: string) => standee(w, 5, (p) => {
    const c: [number, number, number][] = [];
    for (let i = 0; i * 1.9 < w - 4; i++) c.push([-w / 2 + 2 + i * 1.9, 1.3 + Math.sin(i * 1.7 + seed) * 0.5, 1.2 + Math.sin(i * 2.3 + seed) * 0.45]);
    p.puffs(color, c, 0.5, 0.12);
  }, { res: 44 });
  ([[-34, 40, 1, "#f6ead2", 0.5, 24], [-13, 26, 2, "#fdf6e6", -0.9, 5], [-5, 17, 5, C.white, 1.3, 27]] as const).forEach(([x, w, seed, color, speed, z]) => {
    const o = bank(w, seed, color);
    layer(o, (t, k) => o.position.set(x, -4.5 + k * (x === -5 ? 4.6 : 5.2), z + Math.sin(t * 0.12 * speed + seed) * 5));
  });

  // Rows of paper waves rock against each other in front
  const cols: [string, string][] = [["#4fa3a5", "#a5dad6"], ["#2d8d95", "#8fd0cb"], ["#1f7685", "#7cc3c4"], ["#17606f", "#5cb0b5"]];
  cols.forEach(([body, light], i) => {
    const o = standee(60, 5, (p) => swell(p, 60, 5, body, light, (i % 2) * 1.25), { res: 40, rim: 0.1 });
    layer(o, (t, k) => {
      const ph = t * 0.8 + i * 1.4;
      o.position.set(5 + i * 3.4, -5 + k * (1.75 - i * 0.22) + Math.cos(ph) * 0.3, 11 + Math.sin(ph) * 1.1);
    });
  });

  // A sailboat, with a gull for company
  const boat = standee(4, 4.6, (p) => {
    p.poly("#c8452c", [[-1.5, 0.75], [1.6, 0.75], [1.1, 0.1], [-1.1, 0.1]], 0.05);
    p.line("#6d5a4b", [[0, 0.7], [0, 4.2]], 0.09, 0.02);
    p.poly(C.white, [[0.1, 4.1], [0.1, 1], [1.5, 1]], 0.05);
    p.poly("#f3c14f", [[-0.1, 3.7], [-0.1, 1], [-1.2, 1]], 0.05);
  }, { res: 90 });
  layer(boat, (t, k) => {
    boat.position.set(6.6, -3 + k * 3.1 + Math.sin(t * 1.3) * 0.16, 17 - ((t * 0.35) % 14));
    boat.rotation.z = Math.sin(t * 1.1) * 0.06;
  });
  for (let i = 0; i < 4; i++) {
    const o = standee(1.6, 1, (p) => gull(p, 0, 0.5, 0.55), { res: 90 });
    layer(o, (t, k) => o.position.set(6 + i, k * (9 + i * 1.3) + Math.sin(t * 1.2 + i * 2) * 0.4, 24 - ((t * 0.8 + i * 5.3) % 26)));
  }

  ticks.push((t, carN) => {
    const show = carN > -62 && carN < 26;
    // Saved for the side-on view: from behind they would look like cut-outs
    const k = Math.max(0, unfolded(-6)) * smooth(-28, -15, carN) * Math.min(1, Math.max(0, (26 - carN) / 16));
    for (const { o, move } of layers) {
      o.visible = show && k > 0.01;
      if (o.visible) move(t, k);
    }
  });
}
