import { C, seeded, type Draw, type Pen } from "./paper";
import { dog, fir, person, pizza, roundTree, sun, swan, tower, victorian, waterTower } from "./drawings";
import { CITY, COAST, DOG } from "./people";

/** One creased sheet standing across the spine. */
export type Layer = {
  /** Where the crease meets the spine. Negative is the back of the card. */
  z: number;
  /** Half width and height, in page units (a page is 5 x 7). */
  w: number;
  h: number;
  /** How far the wings sweep back, in degrees. More sweep pops up sooner. */
  sweep: number;
  draw: Draw;
};

export type Spread = {
  id: string;
  ground: string;
  page: Draw;
  layers: Layer[];
};

const mirror = (f: (s: 1 | -1) => void) => {
  f(-1);
  f(1);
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

function rotunda(p: Pen, stone: string, light: string, shade: string) {
  // Dome
  p.disc(stone, 0, 3.55, 1.2, 1.25, 0.1);
  p.c.save();
  p.c.beginPath();
  p.c.ellipse(0, 3.55, 1.2, 1.25, 0, 0, Math.PI * 2);
  p.c.clip();
  for (let i = -3; i <= 3; i++) p.line(shade, [[i * 0.09, 4.9], [i * 0.42, 3.4]], 0.035, 0);
  p.c.restore();
  p.rect(light, -1.5, 3.3, 3, 0.26, 0.06);
  p.rect(stone, -1.42, 2.7, 2.84, 0.62, 0.05);
  // Frieze: a row of dancing panels
  for (let i = -3; i <= 3; i++) {
    p.rect(light, i * 0.39 - 0.15, 2.8, 0.3, 0.4, 0.02);
    p.disc(shade, i * 0.39, 3.06, 0.05, undefined, 0);
    p.line(shade, [[i * 0.39, 3.0], [i * 0.39 + 0.05, 2.86]], 0.05, 0);
  }
  p.rect(light, -1.6, 2.5, 3.2, 0.24, 0.06);
  p.rect(stone, -1.4, 0, 2.8, 2.5, 0.05);
  p.arch(shade, 0, 0, 1.3, 2.2, 0);
  p.hole(0, 0, 1.12, 2.08);
  mirror((s) => {
    p.arch(shade, s * 1.06, 0.1, 0.34, 1.9, 0);
    for (const x of [0.78, 1.34]) {
      p.rect(light, s * x - 0.09, 0, 0.18, 2.4, 0.05);
      p.rect(light, s * x - 0.14, 2.32, 0.28, 0.14, 0.03);
      p.rect(light, s * x - 0.14, 0, 0.28, 0.12, 0.03);
    }
  });
}

const palace: Spread = {
  id: "palace",
  ground: "#8cb779",
  page: (p) => {
    // The lagoon, with the rotunda upside down in it
    p.disc("#cfe3a2", 0, -0.75, 4.6, 1.85, 0);
    p.disc("#4fa3aa", 0, -0.8, 4.35, 1.65, 0.12);
    p.disc("#68b8ba", 0, -0.75, 3.9, 1.35, 0);
    p.c.save();
    p.c.globalAlpha = 0.45;
    p.rect("#f0b98f", -1.2, -1.7, 2.4, 1.5, 0);
    p.disc("#f0b98f", 0, -1.7, 1.0, 0.42, 0);
    p.c.restore();
    for (let i = 0; i < 9; i++) p.line("rgba(255,255,255,.75)", [[-3.4 + i * 0.8, -0.6 - (i % 4) * 0.33], [-2.9 + i * 0.8, -0.6 - (i % 4) * 0.33]], 0.035, 0);
    p.line("#f3e6c4", [[-5.4, -1.15], [-3.6, -2.35], [0, -2.95], [3.6, -2.35], [5.4, -1.15]], 0.95, 0);
  },
  layers: [
    {
      z: -1.9, w: 4.5, h: 4.7, sweep: 20,
      draw: (p) => {
        // Presidio: eucalyptus and cypress
        p.puffs("#a9cfc4", Array.from({ length: 11 }, (_, i) => [-4 + i * 0.8, 1.9 + Math.sin(i * 1.7) * 0.35, 0.62] as [number, number, number]), 0);
        const rnd = seeded(4);
        for (let i = 0; i < 12; i++) {
          const x = -4.0 + i * 0.73;
          if (Math.abs(x) < 0.9) continue;
          const h = 2.6 + rnd() * 1.1;
          p.line("#e7d3b6", [[x, 0], [x + 0.08, h * 0.55], [x - 0.04, h]], 0.12);
          p.line("#e7d3b6", [[x + 0.06, h * 0.5], [x + 0.34, h * 0.8]], 0.07);
          const col = ["#3e7a5c", "#5a9668", "#2f6650"][i % 3];
          p.puffs(col, [[x - 0.24, h, 0.34], [x + 0.2, h + 0.18, 0.38], [x + 0.36, h - 0.28, 0.27]]);
        }
      },
    },
    {
      z: -0.95, w: 4.4, h: 2.35, sweep: 21,
      draw: (p) => {
        mirror((s) => {
          p.rect("#d98f68", s > 0 ? 1.3 : -4.25, 0, 2.95, 0.16, 0.04);
          for (let i = 0; i < 6; i++) {
            const x = s * (1.55 + i * 0.5);
            p.rect("#f0b78c", x - 0.1, 0.1, 0.2, 1.55, 0.06);
            p.rect("#fbd9b4", x - 0.1, 0.1, 0.07, 1.55, 0);
            p.rect("#d98f68", x - 0.15, 1.52, 0.3, 0.12, 0.03);
          }
          p.rect("#eba67c", s > 0 ? 1.3 : -4.25, 1.62, 2.95, 0.34, 0.07);
          p.rect("#fbd9b4", s > 0 ? 1.25 : -4.3, 1.9, 3.05, 0.12, 0.04);
          for (const x of [2.3, 3.8]) p.rect("#d98f68", s * x - 0.26, 2.0, 0.52, 0.28, 0.05);
        });
      },
    },
    { z: -0.1, w: 1.8, h: 5.0, sweep: 14, draw: (p) => rotunda(p, "#eba67c", "#fbd9b4", "#c9764f") },
    {
      z: 1.35, w: 4.2, h: 1.1, sweep: 19,
      draw: (p) => {
        mirror((s) => {
          p.puffs(C.pine, Array.from({ length: 5 }, (_, i) => [s * (2.3 + i * 0.42), 0.22 + (i % 2) * 0.12, 0.27] as [number, number, number]), 0);
          p.puffs(C.moss, Array.from({ length: 4 }, (_, i) => [s * (2.5 + i * 0.42), 0.08, 0.2] as [number, number, number]), 0);
        });
        swan(p, -1.35, 0, 0.8);
        swan(p, 0.85, 0, 0.62);
      },
    },
    {
      z: 2.25, w: 3.7, h: 0.8, sweep: 20,
      draw: (p) => {
        for (let i = 0; i < 23; i++) {
          const x = -3.4 + i * 0.31;
          const h = 0.25 + ((i * 37) % 10) * 0.05;
          p.poly(i % 2 ? C.leaf : C.pine, [[x - 0.12, 0], [x + 0.12, 0], [x + ((i % 3) - 1) * 0.12, h]], 0.03);
        }
        p.rect(C.leaf, -3.55, 0, 7.1, 0.1, 0.02);
      },
    },
  ],
};

/** The bridge, square on. Shared by the pop-up and nothing else, so tune freely. */
function goldenGate(p: Pen, color: string, dark: string) {
  const deck = 1.12;
  const cable = (x: number) => {
    const a = Math.abs(x);
    if (a < 2.3) return 1.55 + (a / 2.3) ** 2 * 2.75;
    return 4.3 - ((a - 2.3) / 2.2) * 2.9;
  };
  for (let x = -4.3; x <= 4.3; x += 0.215) {
    if (Math.abs(Math.abs(x) - 2.3) < 0.12) continue;
    p.line(color, [[x, deck + 0.1], [x, Math.max(deck + 0.1, cable(x))]], 0.022, 0.02);
  }
  const line = Array.from({ length: 81 }, (_, i) => [-4.4 + i * 0.11, cable(-4.4 + i * 0.11)] as [number, number]);
  p.line(color, line, 0.085, 0.05);
  mirror((s) => {
    const x = s * 2.3;
    for (const dx of [-0.2, 0.2]) p.poly(color, [[x + dx - 0.13, 0], [x + dx + 0.13, 0], [x + dx + 0.085, 4.62], [x + dx - 0.085, 4.62]], 0.06);
    for (const [y, h] of [[0.5, 0.12], [1.75, 0.26], [2.65, 0.24], [3.5, 0.22], [4.28, 0.26]]) {
      p.rect(color, x - 0.25, y, 0.5, h, 0.04);
      p.rect(dark, x - 0.13, y + 0.05, 0.26, h - 0.1, 0);
    }
    p.rect(C.fog, x - 0.45, 0, 0.9, 0.22, 0.05);
  });
  p.rect(color, -4.4, deck - 0.12, 8.8, 0.24, 0.06);
  for (let x = -4.4; x < 4.4; x += 0.22) p.line(dark, [[x, deck - 0.09], [x + 0.11, deck + 0.07], [x + 0.22, deck - 0.09]], 0.022, 0);
}

const wave = (p: Pen, color: string, y: number, amp: number, off: number, crest = true) => {
  const pts = Array.from({ length: 33 }, (_, i) => {
    const x = -4.4 + i * 0.275;
    return [x, y + Math.sin(x * 2.6 + off) * amp] as [number, number];
  });
  p.ridge(color, pts, 0, 0.09);
  if (crest) p.line(C.white, pts.slice(1, -1).map(([x, yy]) => [x, yy - 0.05] as [number, number]), 0.028, 0);
};

const bridge: Spread = {
  id: "golden-gate",
  ground: "#1a6f86",
  page: (p) => {
    for (let r = 0; r < 9; r++) {
      const pts = Array.from({ length: 41 }, (_, i) => {
        const x = -5.2 + i * 0.26;
        return [x, 2.6 - r * 0.72 + Math.abs(x) * 0.26 + Math.sin(x * 2.2 + r * 1.9) * 0.08] as [number, number];
      });
      p.line(r % 2 ? "#3f9aa8" : "#2a8496", pts, 0.13, 0.02);
      if (r % 3 === 0) p.line("rgba(255,255,255,.65)", pts.slice(5 + r * 2, 14 + r * 2), 0.03, 0);
    }
  },
  layers: [
    {
      z: -1.7, w: 4.5, h: 5.0, sweep: 18,
      draw: (p) => {
        sun(p, 0.9, 3.3, 1.45, ["#f7a35c", "#fab974", "#fdd193"]);
        p.ridge("#d7785c", [[-4.4, 2.2], [-3.1, 3.1], [-1.7, 2.1], [-0.4, 1.7], [1.2, 2.2], [2.7, 3.0], [4.4, 1.9]]);
        p.ridge("#a9503f", [[-4.4, 1.3], [-2.9, 2.1], [-1.4, 1.35], [0.2, 0.95], [1.8, 1.6], [3.4, 2.1], [4.4, 1.5]]);
        p.puffs("#fbf4ea", [[-3.2, 0.95, 0.42], [-2.5, 1.12, 0.55], [-1.7, 0.95, 0.42], [-0.9, 0.85, 0.35]], 0.5);
        p.puffs("#fbf4ea", [[1.5, 0.8, 0.35], [2.3, 1.02, 0.5], [3.1, 0.9, 0.42]], 0.45);
      },
    },
    { z: 0.05, w: 4.55, h: 4.8, sweep: 9, draw: (p) => goldenGate(p, C.orangeDark, "#8a2a18") },
    { z: 0.75, w: 4.55, h: 4.8, sweep: 9, draw: (p) => goldenGate(p, C.orange, C.orangeDark) },
    {
      z: 1.75, w: 4.4, h: 1.15, sweep: 18,
      draw: (p) => {
        p.puffs("#eef3f3", [[-4, 0.35, 0.3], [-3.4, 0.52, 0.42], [-2.7, 0.5, 0.36], [-2, 0.36, 0.3], [-1.4, 0.25, 0.22]], 0);
        p.puffs("#eef3f3", [[1.7, 0.28, 0.25], [2.3, 0.45, 0.36], [3.0, 0.55, 0.42], [3.7, 0.4, 0.32]], 0);
        wave(p, "#2a8496", 0.28, 0.06, 0.4);
      },
    },
    {
      z: 2.6, w: 4.3, h: 0.95, sweep: 18,
      draw: (p) => {
        wave(p, "#4fb0b5", 0.42, 0.09, 2.1);
        // A sailboat for scale
        p.poly(C.white, [[-1.75, 0.5], [-1.75, 0.93], [-1.42, 0.5]], 0.03);
        p.poly(C.poppy, [[-1.8, 0.5], [-1.8, 0.85], [-2.02, 0.5]], 0.03);
        p.poly(C.orangeDark, [[-2.1, 0.46], [-1.38, 0.46], [-1.5, 0.3], [-1.98, 0.3]], 0.03);
        wave(p, "#1f7288", 0.24, 0.07, 0);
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
      z: 1.75, w: 3.6, h: 1.95, sweep: 17,
      draw: (p) => {
        person(p, COAST[0], -1.55, 0, 0.98, { holding: "pizza" });
        pizza(p, -1.55, 0.8, 0.4, 0.52);
        person(p, COAST[1], 1.45, 0, 0.98, { wave: true });
        dog(p, DOG, 2.2, 0, 0.8);
        // Presents
        for (const [x, w, h, a, b] of [[-2.55, 0.7, 0.55, C.orange, C.butter], [-3.15, 0.45, 0.4, C.teal, C.white], [2.95, 0.5, 0.6, C.poppy, C.orangeDark], [3.36, 0.34, 0.36, C.pink, C.white]] as const) {
          p.rect(a, x - w / 2, 0, w, h, 0.05);
          p.rect(b, x - 0.05, 0, 0.1, h, 0);
          p.disc(b, x - 0.09, h + 0.05, 0.1, 0.06, 0.02);
          p.disc(b, x + 0.09, h + 0.05, 0.1, 0.06, 0.02);
        }
      },
    },
  ],
};

export const SPREADS: Spread[] = [sf, palace, bridge, finale];
