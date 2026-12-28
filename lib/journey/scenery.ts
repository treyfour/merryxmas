import * as THREE from "three";
import { C, art, card, clamp, seeded, smooth, solid, standee } from "./paper";
import { LAND, foldable, foldableShadow, landHeight, roadHeading, roadX, roadY, unfolded } from "./coast";
import { makeBridge } from "./bridge";
import { makeCity } from "./city";
import { COTTAGE, makeCottage } from "./cottage";
import { makeMarina } from "./marina";
import { makeMendocino } from "./mendocino";
import { makeSplash } from "./surf";
import { dog, gull, person, waterTower, waves } from "./drawings";
import { COAST, DOG } from "./people";
import { makeOysterFarm } from "./tomales";
import { MAP_STOP } from "./stops";
import { TREES } from "./trees";

/** Called each frame with the time, how far north the car is, and where we are in the story. */
export type Tick = (t: number, carN: number, p: number) => void;
/** Stand something on the map at x, n so that it folds up as the car approaches. */
export type Put = (o: THREE.Object3D, x: number, n: number, y?: number, ry?: number) => THREE.Group;

/** Lamps and windows that come on at night share these. */
export const lamps = {
  window: new THREE.MeshLambertMaterial({ color: "#39566a", emissive: "#ffc85c", emissiveIntensity: 0, side: THREE.DoubleSide }),
  bulb: new THREE.MeshLambertMaterial({ color: "#fff1c9", emissive: "#ffd98a", emissiveIntensity: 0.2 }),
};

function forest(add: (o: THREE.Object3D) => void) {
  const spots: Record<keyof typeof TREES, THREE.Matrix4[]> = { fir: [], cypress: [], pine: [], bush: [], redwood: [], fern: [] };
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
    const n = 4 + rnd() * 519;
    const x = roadX(n) + (rnd() - 0.45) * 90;
    if (n > 288 && n < 372) continue;
    const r = rnd();
    plant(r < 0.55 ? "bush" : r < 0.75 ? "cypress" : "fir", x, n, r < 0.55 ? 1 : 1.05, 3);
  }
  // The Presidio: tall cypress and pine crowding over the road
  for (let i = 0; i < 330; i++) {
    const n = -84 + rnd() * 51;
    const r = rnd();
    const x = roadX(n) + (rnd() < 0.5 ? -1 : 1) * (3.4 + Math.pow(rnd(), 1.5) * 34);
    // Keep the line of sight from the Marina to the bridge open
    if (r < 0.8 && x > Math.min(roadX(n), -3)) continue;
    plant(r < 0.42 ? "cypress" : r < 0.8 ? "fir" : "bush", x, n, r < 0.42 ? 1.35 : r < 0.8 ? 1.3 : 1.1, 3.2);
  }
  // Conifers on the inland ridges
  for (let i = 0; i < 900; i++) {
    const n = 20 + rnd() * 495;
    plant("fir", roadX(n) + 16 + rnd() * 48, n, 1.35);
  }
  // The redwoods crowd right up to the road
  for (let i = 0; i < 300; i++) {
    const n = 290 + rnd() * 64;
    const side = rnd() < 0.5 ? -1 : 1;
    plant("redwood", roadX(n) + side * (5 + Math.pow(rnd(), 1.4) * 34), n, 0.92, 4.6);
  }
  for (let i = 0; i < 700; i++) {
    const n = 290 + rnd() * 76;
    plant("fern", roadX(n) + (rnd() - 0.5) * 26, n, 1.1, 2.1);
  }
  // Tall pines behind the cabin and out along its bluff
  for (let i = 0; i < 90; i++) {
    const n = 402 + rnd() * 30;
    plant("pine", -25 + rnd() * 40, n, 1.05, 3.4);
  }
  // Dark woods on both sides of Big River
  for (let i = 0; i < 260; i++) {
    const n = 424 + rnd() * 62;
    plant("fir", roadX(n) + 9 + rnd() * 46, n, 1.5, 8);
  }
  for (const [x, n] of [[-17.5, 482], [-14.5, 484.5], [-2.5, 484], [0.5, 481.5]]) plant("pine", x, n, 0.95);
  for (const kind of Object.keys(TREES) as (keyof typeof TREES)[]) {
    const geo = TREES[kind]();
    const mat = foldable(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), "standing");
    // Split by distance north so far-off trees are skipped
    for (let n = -90; n < 530; n += 58) {
      const list = spots[kind].filter((m) => -m.elements[14] >= n && -m.elements[14] < n + 58);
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
const CLEARINGS: [number, number, number][] = [[-6, 254, 10], [5, 100, 13], [18, 92, 13], [10, 84, 7], [0, 166, 10], [COTTAGE.x, COTTAGE.n, 5.4], [-4, 404, 7], [-15, 397, 8.5], [-30, 480, 11], [-12, 478, 7.5], [-4, 471, 8], [-20, 473, 5], [-3, 455, 16], [9, 455, 5]];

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

/** Everything that stands on the coast. Returns a per-frame update. */
export function makeScenery(displayFont: string) {
  const group = new THREE.Group();
  const ticks: Tick[] = [];
  const standing: { o: THREE.Object3D; n: number; y: number; ry: number }[] = [];
  const rnd = seeded(77);

  /** Place something that folds up out of the page as the car approaches. */
  const put: Put = (o, x, n, y = Math.floor(landHeight(x, n) / 0.8) * 0.8 + 0.12, ry = 0) => {
    const hinge = new THREE.Group();
    o.rotation.y += ry;
    hinge.add(o);
    hinge.position.set(x, y, -n);
    group.add(hinge);
    standing.push({ o: hinge, n, y, ry });
    return hinge;
  };

  forest((o) => group.add(o));

  // --- San Francisco, the Presidio and the bridge
  makeCity(group, put, ticks);
  makeMarina(group, put, ticks, displayFont);
  for (const [x, n, ry] of [[-22, -66, 0.5], [-19, -76, 0.4]]) put(house(2.4, 1.7, 3.2, "#fbf6ea", "#b4512f"), x, n, undefined, ry);
  makeBridge(group, put, ticks);

  makeOysterFarm(group, put, ticks, displayFont);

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
    const cols: [string, string][] = [["#2d8d95", "#a5dad6"], ["#1f7685", "#7cc3c4"], ["#17606f", "#5cb0b5"], ["#134f60", "#4b9ca6"]];
    for (let i = 0; i < 4; i++) {
      const s = standee(24, 3.4, (p) => waves(p, 24, 3.4, cols[i][0], cols[i][1], 5 + i), { res: 64, rim: 0.07 });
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
    ([[-12.6, 251.6, 0], [-11.4, 244.2, 1.9], [-16.2, 256, 3.4], [-22.6, 251.4, 4.6], [-26.6, 260, 2.7]] as const).forEach(([x, n, ph], i) => {
      const splash = makeSplash();
      splash.mesh.position.set(x, 0, -n);
      splash.mesh.rotation.y = -0.42;
      group.add(splash.mesh);
      ticks.push((t) => splash.update(t, ph, 1, unfolded(254) > 0.9, i % 2 ? 1 : 1.35));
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

  // --- The village of Mendocino
  {
    const homes: [number, number, string][] = [
      [-24, 484, "#ddb6c4"], [-20.5, 486, "#9ec3c5"], [-17, 488.5, "#f0d59a"], [-13.5, 489.5, "#f7f0e2"], [-10, 490, "#e2a38b"], [-6.5, 488, "#9ec3c5"],
      [-27, 481.5, "#f7f0e2"], [-1.5, 489, "#f0d59a"], [6.5, 483, "#f7f0e2"], [9.5, 477, "#9ec3c5"],
    ];
    homes.forEach(([x, n, c], i) => put(house(1.9 + (i % 3) * 0.25, 1.5 + (i % 2) * 0.5, 2.3, c, ["#59506f", "#7a4a3c", "#46606d"][i % 3]), x, n, undefined, ((i * 37) % 7) * 0.12 - 0.3));
    // The white hall with the golden figures on its cupola
    const hall = new THREE.Group();
    hall.add(house(2.7, 2.3, 4.4, "#fbf6ea", "#4d5464"));
    const tier = (w: number, h: number, y: number, c: string) => hall.add(solid(new THREE.BoxGeometry(w, h, w), card(c), 0, y, 1.4));
    tier(1.2, 1.1, 4, "#fbf6ea");
    tier(1.45, 0.16, 4.6, "#e3e0d6");
    tier(0.8, 0.95, 5.1, "#fbf6ea");
    tier(1.1, 0.16, 5.65, "#e3e0d6");
    const figures = standee(1.7, 1.7, (p) => {
      p.poly("#c9a94a", [[-0.62, 0], [-0.1, 0], [-0.3, 0.75], [-0.46, 0.75]], 0.02);
      p.disc("#c9a94a", -0.38, 0.86, 0.12, undefined, 0.02);
      p.poly("#b8953a", [[0, 0], [0.5, 0], [0.38, 1.05], [0.16, 1.05]], 0.02);
      p.disc("#b8953a", 0.27, 1.17, 0.13, undefined, 0.02);
      p.poly("#c9a94a", [[0.4, 1.05], [0.78, 1.4], [0.66, 0.35]], 0.02);
      p.line("#b8953a", [[0.2, 0.9], [-0.3, 0.7]], 0.09, 0.02);
    }, { res: 100 });
    figures.position.set(0, 5.7, 1.4);
    hall.add(figures);
    put(hall, -19.5, 482, undefined, 0.5);
    for (const [x, n, a, b] of [[-22.5, 488.5, "#8c5a45", "#c98a62"], [-7, 486, "#5f7f86", "#a9c0bb"], [-25.5, 487, "#7a4a3c", "#d6a878"]] as const) {
      put(standee(2.6, 5.4, (p) => waterTower(p, 0, 0, 2.4, a, b), { res: 70 }), x, n, undefined, 0.35);
    }
    // Where we stay: a cabin in the pines, just short of the village
    makeCottage(group, put, ticks, Math.floor(landHeight(COTTAGE.x, COTTAGE.n) / 0.8) * 0.8, displayFont);
    // Path lights from the road to the door
    for (let i = 0; i < 6; i++) put(solid(new THREE.SphereGeometry(0.12, 8, 6), lamps.bulb), -5.2 + i * 1.3, 405.4 + Math.sin(i) * 0.2, landHeight(-5.2 + i * 1.3, 405.4) + 0.25);
  }
  makeMendocino(group, put, ticks, displayFont);

  // Lettering laid flat on the water, like a printed map
  {
    const label = (text: string, size: number, x: number, n: number, show: (carN: number, p: number) => number) => {
      const w = text.length * size * 0.72;
      const map = art(w, size * 1.5, (p) => p.text("#f6ecd6", text, 0, size * 0.75, size, displayFont, 0), { res: Math.min(26, 400 / size), rim: 0 });
      const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, size * 1.5, 20, 1).rotateX(-Math.PI / 2), mat);
      m.position.set(x, 0.14, -n);
      m.renderOrder = 2;
      group.add(m);
      ticks.push((_, carN, p) => {
        mat.opacity = 0.9 * show(carN, p);
        m.visible = mat.opacity > 0.01;
      });
    };
    const leaving = (carN: number, p: number) => (p < 3.5 ? smooth(-96, -84, carN) * (1 - smooth(-44, -30, carN)) : 0);
    // On the map itself, and at the end when we pull out to it
    const above = (carN: number, p: number) => (carN > 5000 ? 1 : smooth(MAP_STOP - 0.3, MAP_STOP - 0.1, p));
    label("Pacific Ocean", 6, -44, -36, leaving);
    label("San Francisco Bay", 4, 40, -66, leaving);
    label("Pacific Ocean", 40, -330, 20, above);
    label("California", 40, 330, 300, above);
  }

  // River bridges
  for (const [n0, n1] of [[215, 229], [439, 461]]) {
    for (let n = n0; n <= n1; n += 3.4) {
      const y = roadY(n);
      put(solid(new THREE.BoxGeometry(2.4, y + 1.2, 0.5).translate(0, -(y + 1.2) / 2, 0), card("#e9e0cd")), roadX(n), n, y - 0.6, roadHeading(n));
    }
  }

  /** `high` means we are so far up that props are specks, so they are left out. */
  const update = (t: number, carN: number, p: number, high = false) => {
    for (const s of standing) {
      const k = unfolded(s.n);
      s.o.visible = k > 0.02 && !high;
      if (k === 1) {
        if (s.o.userData.up) continue;
        s.o.userData.up = true;
      } else s.o.userData.up = false;
      s.o.rotation.x = (1 - k) * 1.5;
      s.o.position.y = s.y * smooth(0, 1, k);
    }
    for (const f of ticks) f(t, carN, p);
  };
  return { group, update };
}
