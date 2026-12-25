import { C, seeded, type Draw, type Pen } from "./paper";
import { dog, fir, person, roundTree, sun, tower, victorian, waterTower } from "./drawings";
import { CITY, COAST, DOG } from "./people";
import { NEXT } from "./stops";

/** One creased sheet standing across the spine. */
export type Layer = {
  /** Where the crease meets the spine. Negative is the back of the card. */
  z: number;
  /** Half width and height, in page units (a page is 5 x 7). */
  w: number;
  h: number;
  /** How far the wings sweep back, in degrees. More sweep pops up sooner. */
  sweep: number;
  /** `font` is the display lettering, for signs. */
  draw: (p: Pen, font: string) => void;
};

export type Spread = {
  id: string;
  ground: string;
  page: Draw;
  layers: Layer[];
};

function streetPage(p: Pen) {
  // A street that follows the fold of the pop-ups
  const road = (dy: number, w: number, color: string) =>
    p.line(color, [[-5.4, dy + 1.4], [0, dy - 0.45], [5.4, dy + 1.4]], w, 0);
  road(-1.6, 1.35, "#f7efe0");
  road(-1.6, 1.05, "#5d6b78");
  for (let i = -7; i <= 7; i++) {
    const x = i * 0.66;
    const y = -2.05 + Math.abs(x) * 0.343;
    const s = Math.sign(i) || 1;
    p.line("#f8e3a4", [[x, y], [x + 0.26, y + 0.09 * s]], 0.05, 0);
  }
}

const sf: Spread = {
  id: "san-francisco",
  ground: "#f2c879",
  page: streetPage,
  layers: [
    {
      z: -1.5, w: 4.5, h: 5.7, sweep: 20,
      draw: (p) => {
        sun(p, -2.35, 3.7, 1.15, ["#f9b84a", "#fbca68", "#fddc8d"]);
        // Twin Peaks and Sutro Tower
        p.ridge("#5f9c93", [[-4.4, 1.3], [-3.2, 2.35], [-2.2, 1.8], [-1.2, 2.5], [0, 1.6], [2, 1.9], [4.4, 1.2]]);
        for (const x of [-3.32, -3.08]) p.line(C.orange, [[x, 2.2], [x + (x < -3.2 ? 0.04 : -0.04), 3.1], [x + (x < -3.2 ? -0.03 : 0.03), 3.95]], 0.055);
        p.line(C.orange, [[-3.3, 2.75], [-3.1, 2.75]], 0.05);
        p.line(C.orange, [[-3.3, 3.2], [-3.1, 3.2]], 0.05);
        // Downtown
        tower(p, 0.55, 0.62, 2.9, "#e8785c", 1);
        tower(p, 3.6, 0.66, 2.35, "#e8785c", 2);
        tower(p, 2.85, 0.6, 3.1, "#39788a", 3);
        tower(p, 1.05, 0.55, 3.45, "#2c5f74", 4);
        // Salesforce Tower
        p.puffs("#8fc4c6", [[2.2, 4.35, 0.36]], undefined);
        tower(p, 2.2, 0.72, 4.4, "#8fc4c6", 5, "rgba(255,255,255,.7)");
        // Transamerica Pyramid
        p.poly(C.white, [[1.28, 0], [2.02, 0], [1.68, 5.45], [1.62, 5.45]], 0.08);
        p.poly("#d9e3e2", [[1.65, 0], [2.02, 0], [1.68, 5.45], [1.65, 5.45]], 0);
        for (let y = 0.4; y < 4.2; y += 0.2) {
          const w = 0.3 * (1 - y / 5.5);
          p.line("rgba(44,95,116,.55)", [[1.65 - w, y], [1.65 + w, y]], 0.045, 0);
        }
        // Coit Tower on its hill
        p.ridge("#3f7d70", [[-2.1, 0.8], [-1.2, 1.75], [-0.3, 1.9], [0.4, 1.0], [0.9, 0.7]]);
        p.rect("#fbeed3", -0.86, 1.65, 0.36, 1.5, 0.06);
        for (const x of [-0.79, -0.68, -0.57]) p.rect("#d8b98a", x - 0.025, 2.8, 0.05, 0.24, 0);
        p.rect("#fbeed3", -0.9, 3.12, 0.44, 0.1, 0.03);
      },
    },
    {
      z: -0.4, w: 4.4, h: 3.0, sweep: 21,
      draw: (p) => {
        p.ridge("#2f6d63", [[-4.3, 1.6], [-3, 1.95], [-1.6, 1.15], [0, 0.95], [1.8, 1.3], [3.2, 1.75], [4.3, 1.4]]);
        const rnd = seeded(9);
        const cols = ["#f4a58f", "#fbe2a8", "#7dbdbb", "#f7f0e2", "#e98a6d", "#b7cf9a"];
        for (let i = 0; i < 17; i++) {
          const x = -4.0 + i * 0.5;
          const base = 0.35 + 0.5 * Math.abs(Math.sin(x * 0.55 + 0.4)) + rnd() * 0.1;
          const h = 0.75 + rnd() * 0.35;
          p.rect(cols[i % 6], x - 0.22, 0, 0.44, base + h, 0.06);
          p.poly(i % 2 ? "#a4503f" : "#46606d", [[x - 0.27, base + h], [x + 0.27, base + h], [x, base + h + 0.24]], 0.04);
          for (const dx of [-0.11, 0.09]) for (const dy of [0.2, 0.5]) p.rect("#35566b", x + dx - 0.045, base + h - dy, 0.1, 0.14, 0);
        }
      },
    },
    {
      z: 0.95, w: 4.3, h: 2.35, sweep: 20,
      draw: (p) => {
        const cols: [string, string][] = [["#6fb6ba", C.white], ["#f5c86b", C.white], ["#ee8d79", C.white], ["#f7efdc", "#c96a50"], ["#8fb98a", C.white], ["#c79bc0", C.white], ["#f0a35d", C.white]];
        [-3.55, -2.6, -1.65, -0.7, 0.7, 1.65, 2.6].forEach((x, i) => victorian(p, x, 0, 0.92, 1.95 + (i % 2) * 0.2, cols[i][0], cols[i][1]));
        roundTree(p, 3.55, 0, 1.25, C.pine);
        roundTree(p, 0, 0, 0.95, C.leaf);
      },
    },
    {
      z: 3.05, w: 4.0, h: 1.75, sweep: 20,
      draw: (p) => {
        // Waiting at the kerb for the car with no driver
        person(p, CITY[1], -2.75, 0.05, 0.82, { wave: true });
        person(p, CITY[0], -2.05, 0.05, 0.82);
        p.puffs(C.leaf, Array.from({ length: 17 }, (_, i) => [-3.85 + i * 0.48, 0.16 + (i % 3) * 0.05, 0.2] as [number, number, number]), 0);
        p.puffs(C.pine, Array.from({ length: 12 }, (_, i) => [-3.7 + i * 0.68, 0.08, 0.17] as [number, number, number]), 0);
        for (let i = 0; i < 9; i++) p.disc(i % 2 ? C.poppy : C.orange, -3.5 + i * 0.86, 0.27 + (i % 3) * 0.06, 0.06, undefined, 0.02);
      },
    },
  ],
};

const finale: Spread = {
  id: "merry-christmas",
  ground: "#2d5d58",
  page: (p) => {
    p.disc("#3c756b", 0, 0, 4.6, 2.9, 0);
    p.disc("#f0dcae", 0, -1.0, 2.6, 1.5, 0.06);
    p.line("#f0dcae", [[0, -1], [0, -3.6]], 1.0, 0);
    const rnd = seeded(21);
    for (let i = 0; i < 70; i++) {
      const x = (rnd() - 0.5) * 9.6;
      const y = (rnd() - 0.5) * 6.6;
      if (Math.abs(x) < 2.7 && y < 0.6) continue;
      p.disc(i % 3 ? "#5d9c7c" : C.butter, x, y, 0.05 + rnd() * 0.05, undefined, 0);
    }
  },
  layers: [
    {
      z: -1.9, w: 4.5, h: 5.0, sweep: 20,
      draw: (p) => {
        p.ridge("#27356e", [[-4.4, 3.2], [-3, 4.2], [-1.4, 4.6], [0.3, 4.75], [2, 4.5], [3.4, 4.0], [4.4, 3.0]]);
        p.ridge("#34478a", [[-4.4, 2.4], [-2.6, 3.4], [0, 3.7], [2.4, 3.3], [4.4, 2.3]]);
        p.disc("#fff3cf", 2.45, 3.35, 0.5, undefined, 0.12);
        const rnd = seeded(12);
        for (let i = 0; i < 34; i++) {
          const x = (rnd() - 0.5) * 7.6;
          p.disc("#fff3cf", x, 2.1 + rnd() * 1.6, 0.025 + rnd() * 0.03, undefined, 0);
        }
        p.ridge("#17596b", [[-4.4, 1.5], [-2, 1.62], [0, 1.52], [2, 1.62], [4.4, 1.5]]);
        for (let i = 0; i < 6; i++) p.line("#fff3cf", [[2.1 + (i % 2) * 0.1, 1.42 - i * 0.12], [2.7 - (i % 3) * 0.12, 1.42 - i * 0.12]], 0.035, 0);
      },
    },
    {
      z: -0.75, w: 4.4, h: 2.75, sweep: 21,
      draw: (p) => {
        p.ridge("#1f4b48", [[-4.3, 0.5], [-2, 0.7], [0, 0.6], [2, 0.7], [4.3, 0.5]]);
        waterTower(p, -3.4, 0.3, 1.1, "#8c5a45", "#c98a62");
        victorian(p, -2.4, 0, 1.0, 1.75, "#ddb6c4", C.white, true);
        victorian(p, -1.35, 0, 0.92, 1.5, "#9ec3c5", C.white, true);
        victorian(p, 1.5, 0, 1.0, 1.55, "#f0d59a", C.white, true);
        // The white church on the hill
        p.rect("#fbf6ea", 2.35, 0, 0.95, 1.15, 0.05);
        p.poly("#59506f", [[2.25, 1.15], [3.4, 1.15], [2.82, 1.6]], 0.05);
        p.rect("#fbf6ea", 2.62, 1.1, 0.42, 0.72, 0.05);
        p.poly("#59506f", [[2.55, 1.8], [3.1, 1.8], [2.82, 2.7]], 0.05);
        for (const x of [2.55, 2.82, 3.09]) p.arch("#ffd873", x, 0.4, 0.15, 0.48, 0);
        waterTower(p, 3.85, 0, 0.95, "#5f7f86", "#a9c0bb");
      },
    },
    {
      z: 0.35, w: 1.7, h: 4.4, sweep: 24,
      draw: (p) => {
        fir(p, 0, 0, 2.9, 3.95, ["#1d6a4e", "#267a58", "#2f8a62", "#3b9a6d", "#4aaa79"]);
        const cols = [C.orange, C.poppy, "#7fd3cd", C.pink, C.white];
        for (let i = 0; i < 26; i++) {
          const t = i / 26;
          const w = 1.22 * (1 - t * 0.86);
          p.disc(cols[i % 5], Math.sin(i * 2.4) * w * 0.8, 0.55 + t * 2.9, 0.075, undefined, 0.03);
        }
        // A star made of a scallop shell, because this is the coast
        for (let i = -3; i <= 3; i++) p.poly(i % 2 ? "#ffe08a" : C.poppy, [[0, 3.72], [Math.sin(i * 0.36 - 0.18) * 0.52, 3.76 + Math.cos(i * 0.36 - 0.18) * 0.52], [Math.sin(i * 0.36 + 0.18) * 0.52, 3.76 + Math.cos(i * 0.36 + 0.18) * 0.52]], 0.02);
      },
    },
    {
      z: 1.75, w: 4.4, h: 3.5, sweep: 17,
      draw: (p, font) => {
        person(p, COAST[0], -1.45, 0, 0.98);
        person(p, COAST[1], 1.12, 0, 0.98, { wave: true });
        dog(p, DOG, -2.35, 0, 0.8);
        // The signpost: next time, which way?
        p.rect("#8a5a38", 2.86, 0, 0.18, 3.35, 0.05);
        NEXT.forEach((text, i) => {
          const y = 2.88 - i * 0.68;
          const right = i % 2 === 0;
          const pts: [number, number][] = right ? [[1.7, y - 0.28], [3.98, y - 0.28], [4.3, y], [3.98, y + 0.28], [1.7, y + 0.28]] : [[4.2, y - 0.28], [1.92, y - 0.28], [1.6, y], [1.92, y + 0.28], [4.2, y + 0.28]];
          p.poly([C.orange, C.poppy, C.teal][i % 3], pts, 0.06);
          p.text(i % 3 === 1 ? C.ink : C.white, text, right ? 2.88 : 3.02, y - 0.01, 0.27, font, 0);
        });
        // Presents
        for (const [x, w, h, a, b] of [[-3.15, 0.7, 0.55, C.orange, C.butter], [-3.72, 0.45, 0.4, C.teal, C.white]] as const) {
          p.rect(a, x - w / 2, 0, w, h, 0.05);
          p.rect(b, x - 0.05, 0, 0.1, h, 0);
          p.disc(b, x - 0.09, h + 0.05, 0.1, 0.06, 0.02);
          p.disc(b, x + 0.09, h + 0.05, 0.1, 0.06, 0.02);
        }
      },
    },
  ],
};

export const SPREADS: Spread[] = [sf, finale];
