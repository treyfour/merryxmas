import * as THREE from "three";
import { C, card, seeded, solid, standee } from "./paper";
import { dog, person } from "./drawings";
import { heading, pieces, post, blob, ribbon, road, scatter, type Track } from "./path";
import { DOG, TABLE } from "./people";
import { makeRedwoods } from "./redwoods";
import { house } from "./scenery";
import { box } from "./shapes";
import { at, dropFront, flat, mound, panel, rug, table } from "./stage";
import { TREES } from "./trees";

/** The road home: a few bends through the redwoods, then straight into town. */
export const homeX: Track = (s) => {
  const calm = Math.min(1, Math.max(0, (158 - s) / 40));
  return Math.sin(s * 0.052) * 5 * calm * calm * (3 - 2 * calm);
};
export const homeHeading = (s: number) => heading(homeX, s);
/** Where Little Saint stands along that road, and how far to the right. */
export const LUNCH = { s: 186, x: 12.5 };

/** Highway 128 through the redwoods, the vines at Geyserville, and lunch in Healdsburg. */
export function makeInland(font: string) {
  const g = new THREE.Group();
  g.add(at(flat(380, 420, "#a8b568"), 0, 0, -110), ribbon(homeX, -30, 97, 40, 0.02, "#6d7a4a"), road(homeX, -30, 240));
  const redwoods = makeRedwoods(homeX, -14, 92);
  g.add(redwoods.group);

  // Geyserville: rows of vines in winter gold, mustard in flower between them
  const rows: THREE.BufferGeometry[] = [];
  const vines: Parameters<typeof scatter>[1] = [];
  const rnd = seeded(12);
  for (let s = 101; s < 157; s += 2.7) for (const side of [-1, 1]) {
    const x0 = homeX(s) + side * 3.4;
    rows.push(box(30, 0.1, 1.05, x0 + side * 15, 0.06, -s - 1.35, "#e6c545"));
    for (let k = 0; k < 24; k++) vines.push([x0 + side * k * 1.27, s, 0.9 + rnd() * 0.25, rnd() < 0.5 ? 0 : Math.PI]);
  }
  g.add(pieces(rows), scatter(pieces([post(0.06, 0.8, 0, 0, 0, C.bark, 5), blob(0.42, 0, 0.95, 0, "#c98a35", 0.62, 0), blob(0.3, 0.38, 0.9, 0, "#d9a63a", 0.6, 0), blob(0.3, -0.4, 0.88, 0.04, "#a8562f", 0.6, 0)]).geometry, vines));
  const barn = house(3.4, 2.6, 5, "#a03a2c", "#4d5464");
  g.add(at(barn, homeX(126) + 11, 0, -126, 0.5));

  // Hills folding away on both sides, with oaks on them
  const green = ["#8fa65a", "#9db164", "#aebc6e", "#bcc67b"];
  ([[-52, 118, 24, 34, 8], [54, 112, 22, 30, 9], [-60, 172, 26, 32, 7], [60, 176, 24, 34, 9], [6, 268, 62, 22, 9], [-30, 226, 20, 18, 5]] as const).forEach(([x, s, r, d, h], i) => {
    g.add(at(mound(r, d, h, 20 + i, i % 2 ? green : [...green].reverse()), x, 0, -s));
  });
  const oaks: typeof vines = [];
  for (let i = 0; i < 90; i++) {
    const side = i % 2 ? 1 : -1;
    oaks.push([side * (31 + rnd() * 10) + (rnd() - 0.5) * 4, 96 + rnd() * 120, 0.9 + rnd() * 0.7, rnd() * 6]);
  }
  for (let i = 0; i < 26; i++) oaks.push([(i % 2 ? 1 : -1) * (19 + rnd() * 9), 162 + rnd() * 50, 0.8 + rnd() * 0.5, rnd() * 6]);
  g.add(scatter(pieces([post(0.16, 1.3, 0, 0, 0, C.bark, 6), blob(1, 0, 1.9, 0, "#4b7f4d", 0.75), blob(0.75, 0.8, 1.7, 0.2, "#5d9657", 0.7), blob(0.7, -0.75, 1.75, -0.1, "#3f7049", 0.7)]).geometry, oaks));

  // Steam from the hot springs up in the hills
  const steam = Array.from({ length: 5 }, (_, i) => {
    const m = solid(new THREE.IcosahedronGeometry(1, 1), card(C.white));
    m.castShadow = false;
    g.add(m);
    return { m, i };
  });

  // --- Healdsburg
  g.add(ribbon(homeX, 162, 240, 6.4, 0.04, "#e3d8c0"), ribbon(homeX, 160, 240, 1.75, 0.09, "#5d6b78"));
  ([[-9.5, 166, "#e2a38b", 0], [-9.5, 208, "#9ec3c5", 1], [10, 163, "#f0d59a", 2], [10.5, 202, "#ddb6c4", 0], [11, 210, "#f7f0e2", 1]] as const).forEach(([x, s, c, i]) => {
    g.add(at(house(3, 2.6 + i * 0.3, 3.6, c, ["#59506f", "#7a4a3c", "#46606d"][i]), x, 0, -s, x > 0 ? -Math.PI / 2 : Math.PI / 2));
  });
  const lunch = makeLittleSaint(font);
  // Its front faces the road
  g.add(at(lunch.group, LUNCH.x, 0, -LUNCH.s, -Math.PI / 2));
  const streetTrees: typeof vines = [];
  for (const s of [165, 171.5, 197, 205]) streetTrees.push([5.6, s, 0.85, s]);
  for (const s of [163, 199, 206, 213]) streetTrees.push([-5.6, s, 0.85, s]);
  g.add(scatter(TREES.fir(), streetTrees));

  /** `open` is how far the front of Little Saint has folded down. */
  const update = (t: number, open: number) => {
    redwoods.update(t);
    for (const { m, i } of steam) {
      const k = (t * 0.16 + i / steam.length) % 1;
      m.position.set(38 + k * 5, 5.5 + k * 10, -138);
      m.scale.setScalar(0.2 + Math.sin(k * Math.PI) * 1.7);
    }
    lunch.update(t, open);
  };
  return { group: g, update };
}

/** Little Saint: white trusses, lanterns, printed curtains, and flowers by the door. */
function makeLittleSaint(font: string) {
  const g = new THREE.Group();
  const [W, D, H] = [13, 7.5, 5.2];
  g.add(rug(W, D, (p) => { for (let i = 0; i < 14; i++) p.line("rgba(255,255,255,.12)", [[-6.5 + i, 0], [-6 + i, D]], 0.05, 0); }, "#a59d92"));
  // Back wall: a dark mural of a tree over the kitchen, and shelves of bottles
  g.add(at(panel(W, H, (p) => {
    p.rect("#5e2a38", -6.5, 0, 13, 0.35, 0.03);
    p.rect("#2b2a2e", -0.4, 0.5, 6.6, 4.3, 0.08);
    const limb = (x: number, y: number, a: number, L: number, w: number) => {
      const [ex, ey] = [x + Math.cos(a) * L, y + Math.sin(a) * L];
      p.line("#c9a36a", [[x, y], [ex, ey]], w, 0.01);
      if (L > 0.36) { limb(ex, ey, a + 0.5, L * 0.74, w * 0.66); limb(ex, ey, a - 0.45, L * 0.74, w * 0.66); }
    };
    limb(3, 0.8, 1.57, 1.15, 0.2);
    for (const y of [2, 2.9]) {
      p.rect("#7a4a34", -6, y, 4.8, 0.12, 0.05);
      for (let i = 0; i < 11; i++) p.rect(["#2f5a44", "#c98a35", "#8c2f35", "#e9dcc0"][i % 4], -5.8 + i * 0.42, y + 0.12, 0.2, 0.5 + (i % 3) * 0.08, 0.03, 0.05);
    }
  }, { ground: "#efe4d2" }), 0, 0, -D / 2));
  for (const s of [-1, 1]) {
    const wall = panel(D, H, (p) => { for (const x of [-2.3, 0, 2.3]) { p.rect("#33434f", x - 0.95, 0.5, 1.9, 4, 0.06); p.rect("#cfe6e6", x - 0.85, 0.6, 0.8, 3.8, 0); p.rect("#cfe6e6", x + 0.05, 0.6, 0.8, 3.8, 0); } }, { ground: "#e4d8c4" });
    g.add(at(wall, (s * W) / 2, 0, 0, Math.PI / 2));
  }
  // Open white trusses for a ceiling
  const beams: THREE.BufferGeometry[] = [];
  for (const z of [-2.6, 0, 2.6]) {
    beams.push(box(W, 0.13, 0.13, 0, H + 0.5, z, C.white), box(W, 0.13, 0.13, 0, H - 0.15, z, C.white));
    for (let i = 0; i < 13; i++) beams.push(box(0.09, 0.92, 0.09, 0, 0, 0, C.white).rotateZ(i % 2 ? 0.85 : -0.85).translate(-6 + i, H + 0.17, z));
  }
  g.add(pieces(beams));

  // Dark red posts, with curtains tied back to them
  const curtain = () => standee(1.7, 5, (p) => {
    p.poly("#d9b79c", [[-0.75, 5], [0.75, 5], [0.7, 3], [0.25, 1.9], [0.55, 0], [-0.6, 0], [-0.3, 1.9], [-0.75, 3]], 0.05);
    for (let y = 0.2; y < 4.9; y += 0.36) for (let i = 0; i < 4; i++) p.disc("#b0705c", -0.5 + i * 0.32 + (Math.round(y / 0.36) % 2) * 0.14, y, 0.07, 0.1, 0);
    for (const x of [-0.4, 0, 0.4]) p.line("rgba(90,40,30,.22)", [[x, 5], [x * 0.9, 3], [x * 0.35, 1.9], [x * 0.8, 0]], 0.04, 0);
    p.line("#7a2f3a", [[-0.36, 1.92], [0.32, 1.92]], 0.14, 0.02);
  }, { res: 90 });
  for (const [x, z] of [[-1.9, -1.4], [5, -1.4]]) g.add(solid(new THREE.BoxGeometry(0.3, H, 0.3), card("#5e2a38"), x, H / 2, z), at(curtain(), x + 0.75, 0.1, z + 0.2));

  // The bar in checked tile
  g.add(at(solid(new THREE.BoxGeometry(4.2, 1.25, 1), card("#2f4653")), -4.1, 0.63, -1.9));
  g.add(at(panel(4.2, 1.2, (p) => {
    for (let i = -8; i < 9; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) p.poly(["#d6a94a", "#7d9aa8", "#e9dcc0"][Math.abs(i * 3 + j) % 3], [[i * 0.28, j * 0.28 - 0.14], [i * 0.28 + 0.28, j * 0.28 + 0.14], [i * 0.28, j * 0.28 + 0.42], [i * 0.28 - 0.28, j * 0.28 + 0.14]], 0);
  }, { ground: "#2f4653" }), -4.1, 0, -1.38), solid(new THREE.BoxGeometry(4.4, 0.12, 1.2), card("#8a5a3c"), -4.1, 1.3, -1.9));

  // The flower stand: marble top, striped skirt, black board and a wreath
  g.add(at(panel(2.6, 1.2, (p) => { for (let i = 0; i < 26; i++) p.rect(i % 2 ? "#6f7a6a" : "#f0eadb", -1.3 + i * 0.1, 0, 0.1, 1.2, 0); }), 2.6, 0.05, 1.02), solid(new THREE.BoxGeometry(2.5, 1.15, 1), card("#e0d8c6"), 2.6, 0.6, 0.48), solid(new THREE.BoxGeometry(2.9, 0.14, 1.4), card("#fbf8f1"), 2.6, 1.26, 0.45));
  g.add(at(standee(2.7, 2.9, (p) => {
    p.rect("#22242a", -1.05, 0, 2.1, 2.5, 0.05);
    ["LITTLE SAINT", "FARM", "FLOWERS"].forEach((w, i) => p.text(C.white, w, 0, 2.16 - i * 0.32, i ? 0.27 : 0.23, font, 0));
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      p.disc(["#e8804a", "#f3c14f", "#b9578c", "#f0dcc0", "#8a5fa0"][i % 5], Math.cos(a) * 0.5, 0.66 + Math.sin(a) * 0.5, 0.14, undefined, 0.03);
    }
  }, { res: 120 }), 2.6, 1.32, 0.2));
  for (const [x, c] of [[1.55, "#ee93ad"], [3.75, "#f3c14f"]] as const) g.add(at(standee(0.9, 1.1, (p) => {
    p.poly("#8a5a3c", [[-0.2, 0], [0.2, 0], [0.24, 0.35], [-0.24, 0.35]], 0.03);
    p.puffs(C.leaf, [[-0.18, 0.5, 0.16], [0.18, 0.5, 0.16]], undefined, 0.02);
    p.puffs(c, [[-0.2, 0.68, 0.12], [0.02, 0.8, 0.14], [0.22, 0.68, 0.12]], undefined, 0.03);
  }, { res: 110 }), x, 1.32, 0.85));

  // Lunch for two, menu open
  g.add(at(rug(6.2, 3.6, (p) => {
    p.rect("#a8433c", -2.95, 0.15, 5.9, 3.3, 0);
    p.rect("#efdcc0", -2.65, 0.4, 5.3, 2.8, 0);
    const r = seeded(4);
    for (let i = 0; i < 34; i++) p.disc(["#c8574a", "#5f8f86", "#d9a05a"][i % 3], -2.4 + r() * 4.8, 0.6 + r() * 2.4, 0.09 + r() * 0.1, undefined, 0);
  }, "#efdcc0"), -2.3, 0.03, 1.9));
  g.add(at(table(1.8, 1.2, 0.92, "#b57a4a", "#6d4a34"), -2.4, 0, 1.7));
  const seat = (i: 0 | 1, flip: number, x: number) => {
    const m = standee(2.4, 2.3, (p) => {
      p.rect("#6d4a34", -0.62, 0, 0.1, 1.75, 0.03);
      p.rect("#6d4a34", -0.6, 0.62, 0.75, 0.1, 0.03);
      person(p, TABLE[i], -0.2, 0.08, 1.24, { sit: true });
    }, { res: 170 });
    m.scale.x = flip;
    return at(m, x, 0.04, 1.55);
  };
  g.add(seat(0, 1, -3.9), seat(1, -1, -0.95));
  const menu = standee(1.1, 0.75, (p) => {
    p.poly("#b8322c", [[-0.5, 0.1], [0, 0], [0.5, 0.1], [0.5, 0.7], [0, 0.6], [-0.5, 0.7]], 0.02);
    p.poly(C.white, [[-0.44, 0.17], [-0.02, 0.08], [-0.02, 0.56], [-0.44, 0.64]], 0);
    p.poly("#f3c14f", [[0.03, 0.08], [0.43, 0.17], [0.43, 0.64], [0.03, 0.56]], 0);
  }, { res: 130 });
  menu.rotation.x = -0.7;
  menu.position.set(-1.95, 1, 2);
  g.add(menu, solid(new THREE.CylinderGeometry(0.11, 0.12, 0.5, 10), card("#3c4a26"), -2.75, 1.22, 1.6), solid(new THREE.CylinderGeometry(0.04, 0.08, 0.32, 8), card("#3c4a26"), -2.75, 1.6, 1.6));
  const marley = at(standee(1.5, 1.2, (p) => dog(p, DOG, 0, 0.04, 1.15), { res: 170 }), 0.35, 0.04, 2.9);
  g.add(marley);

  // Lanterns
  const lanterns = [[-4.6, 0.4], [0.7, 1.4], [3.9, 0.2], [-2.2, 2.4]].map(([x, z], i) => {
    const l = new THREE.Group();
    l.add(solid(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 4), card("#33434f"), 0, -0.55, 0), solid(new THREE.CylinderGeometry(0.2, 0.13, 0.42, 6), card("#ffd98a", { glow: 0.7 }), 0, -1.3, 0), solid(new THREE.ConeGeometry(0.28, 0.2, 6), card("#33434f"), 0, -1, 0));
    g.add(at(l, x, H, z));
    return { l, i };
  });

  // The galleries next door
  const gallery = panel(6, 4.4, (p) => {
    p.rect("#33434f", -2.7, 0.35, 3.9, 2.55, 0.06);
    p.rect("#fbf6ea", -2.58, 0.47, 3.66, 2.31, 0);
    p.rect("#7a4a3c", 1.5, 0, 1.05, 2.7, 0.06);
    p.rect("#cfe6e6", 1.65, 0.7, 0.75, 1.75, 0);
    p.text("#33434f", "GALLERY", 0, 3.6, 0.62, font, 0.03);
    // A lobster, a wave and a hill, all for sale
    p.rect("#c9a94a", -2.4, 0.95, 1.05, 1.4, 0.04); p.rect("#2d8d95", -2.3, 1.05, 0.85, 1.2, 0);
    p.puffs(C.orange, [[-1.87, 1.5, 0.16], [-1.87, 1.72, 0.13], [-2.08, 1.95, 0.11], [-1.66, 1.95, 0.11]], undefined, 0.01);
    p.rect("#33434f", -1.15, 1.05, 1, 1.2, 0.04); p.rect("#f7efdc", -1.07, 1.13, 0.84, 1.04, 0); p.disc("#f3a25a", -0.65, 1.75, 0.22, undefined, 0); p.poly("#157a86", [[-1.07, 1.13], [-0.23, 1.13], [-0.23, 1.5], [-0.6, 1.62], [-1.07, 1.42]], 0);
    p.rect("#c9a94a", 0.05, 0.95, 0.9, 1.3, 0.04); p.poly("#4d8b55", [[0.13, 1.03], [0.87, 1.03], [0.87, 1.6], [0.5, 1.95], [0.13, 1.5]], 0);
  }, { ground: "#d98f72", res: 90 });
  g.add(at(solid(new THREE.BoxGeometry(6, 4.4, 5), card("#d98f72")), 10.4, 2.2, 1.1), at(gallery, 10.4, 0, 3.64), solid(new THREE.BoxGeometry(6.3, 0.2, 5.4), card(C.white), 10.4, 4.45, 1.1));
  g.add(at(standee(1.3, 1.5, (p) => { p.line(C.bark, [[-0.4, 0], [0, 1.4], [0.4, 0]], 0.08); p.rect(C.white, -0.45, 0.5, 0.9, 0.7, 0.04); p.puffs("#ee93ad", [[-0.15, 0.85, 0.13], [0.12, 0.92, 0.14]], undefined, 0); }, { res: 100 }), 8.3, 0, 5));

  // The front, which folds down when we arrive
  const front = dropFront(W, H, (p) => {
    p.rect("#5e2a38", -6.5, 4.05, 13, 1.15, 0.05);
    p.text("#fbeed3", "LITTLE SAINT", 0, 4.6, 0.8, font, 0.03);
    for (const x of [-5.1, -2.55, 2.55, 5.1]) {
      p.rect("#33434f", x - 1.12, 0.3, 2.24, 3.5, 0.05);
      for (const c of [-1, 0]) for (const r of [0, 1, 2]) p.rect(r === 2 ? "#ffe2a0" : "#cfe6e6", x + 0.04 + c * 1.06, 0.4 + r * 1.12, 0.98, 1.04, 0);
    }
    p.rect("#33434f", -1.15, 0, 2.3, 3.8, 0.05);
    p.rect("#cfe6e6", -1.03, 0.2, 0.98, 3.4, 0); p.rect("#cfe6e6", 0.05, 0.2, 0.98, 3.4, 0);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; p.disc(i % 2 ? "#e8804a" : C.leaf, 0.54 + Math.cos(a) * 0.32, 2.3 + Math.sin(a) * 0.32, 0.11, undefined, 0.02); }
  }, 80);
  g.add(at(front.group, 0, 0.08, D / 2 + 0.05));

  const update = (t: number, open: number) => {
    front.open(open);
    marley.rotation.z = Math.sin(t * 5) * 0.03;
    for (const { l, i } of lanterns) l.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.05;
  };
  return { group: g, update };
}
