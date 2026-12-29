import * as THREE from "three";
import { C, clamp, lerp, smooth } from "./paper";

/**
 * The full-screen coast: one long strip of land built from stacked sheets of
 * card, like a contour map. `n` runs north (world z = -n), `x` runs east.
 * Everything unfolds from a flat map as the car gets near.
 */

type Key = [n: number, v: number];

/** Smooth curve through keys, and its value anywhere. */
function track(keys: Key[]) {
  return (n: number) => {
    if (n <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [n1, v1] = keys[i];
      const [n2, v2] = keys[i + 1];
      if (n > n2) continue;
      const [n0, v0] = keys[i - 1] ?? keys[i];
      const [n3, v3] = keys[i + 2] ?? keys[i + 1];
      const span = n2 - n1;
      const m1 = n2 === n0 ? 0 : ((v2 - v0) / (n2 - n0)) * span;
      const m2 = n3 === n1 ? 0 : ((v3 - v1) / (n3 - n1)) * span;
      const t = (n - n1) / span;
      const t2 = t * t;
      const t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * v1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * v2 + (t3 - t2) * m2;
    }
    return keys[keys.length - 1][1];
  };
}

/** Highway 1. x and height of the road at each point north. */
export const roadX = track([
  [-215, 0], [-98, 0], [-86, -2], [-72, -10], [-58, -13], [-46, -7], [-36, -1], [-28, 0], [6, 0], [20, 5], [34, 9], [48, 6], [62, 9], [78, 9.5], [92, 11.5], [106, 11], [122, 11],
  [138, 8], [152, 12], [166, 11], [180, 8], [196, 4], [210, 8], [222, 9], [234, 4], [246, 1.5], [258, 2], [270, 0], [282, 5],
  [294, 14], [306, 21], [316, 17], [326, 24], [336, 20], [346, 26], [356, 19], [368, 8], [380, 4], [394, 5], [410, 4], [424, 6], [436, 8], [448, 9], [460, 7], [472, 2], [486, -2], [510, 3], [540, 0],
]);
export const roadY = track([
  [-215, 6], [-196, 6.4], [-180, 10], [-166, 14.6], [-154, 18.4], [-148, 18.8], [-141, 16.6], [-126, 9.4], [-115, 4], [-107, 2.7], [-90, 2.6], [-76, 4.4], [-60, 6], [-44, 5.4], [-28, 4.6], [4, 4.6], [20, 5.2], [40, 6.5], [58, 4], [78, 1.7], [106, 1.7], [125, 3.4], [145, 4],
  [160, 2], [176, 2], [195, 4.4], [212, 3.2], [234, 3.8], [246, 8.6], [272, 8.6], [292, 6.4], [310, 5.4], [345, 5.4], [366, 6.6], [392, 7.4], [412, 7.8], [430, 6.4], [444, 5], [456, 5], [468, 7.7], [482, 7.9], [540, 6],
]);
export const roadAt = (n: number, out = new THREE.Vector3()) => out.set(roadX(n), roadY(n), -n);
export const roadHeading = (n: number) => Math.atan2(-(roadX(n + 0.6) - roadX(n - 0.6)), 1.2);

/** Lombard Street, on the steep side of the hill down to the Marina. */
export const LOMBARD = { from: -144.5, to: -121.5 };
/** How far the bends swing off the straight line of the street. */
export const crooked = (n: number) => {
  const { from, to } = LOMBARD;
  return Math.sin(((n - from) / (to - from)) * Math.PI * 8) * 2.1 * smooth(from, from + 2, n) * (1 - smooth(to - 2, to, n));
};

const shore = track([
  [-70, -16], [0, -12], [16, -9], [32, -7], [48, -7], [62, -3], [78, 0.5], [104, 0.5], [118, -1], [130, -4], [142, -5], [156, -4], [184, -5],
  [200, -8], [212, -4], [224, -3], [236, -4], [245, -3.5], [250, -6], [256, -13], [262, -12], [272, -8], [284, -6], [300, -4], [320, -5], [345, -3], [362, -5], [376, -8], [386, -10], [393, -19],
  [402, -25], [414, -26], [426, -18], [436, -8], [446, -5], [454, -10], [462, -26], [476, -34], [490, -28], [500, -12], [516, -8], [540, -8],
]);
const cliff = track([
  [-70, 1.6], [-20, 1.6], [6, 5], [40, 5], [60, 2.4], [80, 1.3], [110, 1.3], [130, 3.2], [150, 2], [175, 1.6], [195, 4.2], [212, 2], [230, 2.2], [241, 8.2], [274, 8.2], [292, 6], [320, 4.6], [350, 4.8], [370, 6.6], [390, 7.4], [420, 7.65], [436, 5.4], [450, 4], [460, 7.65], [492, 7.65], [540, 5],
]);
const hillHeight = track([
  [-70, 3], [-20, 4], [10, 13], [50, 10], [90, 7], [130, 8], [170, 5], [200, 8], [230, 12], [260, 14], [300, 13], [340, 13], [380, 9], [420, 8], [446, 13], [470, 8], [540, 7],
]);
/** Cross streets in the city. */
export const CROSSINGS = [-196, -180, -148, -110];

const riverN = (x: number) => 222 + 5 * Math.sin(x * 0.07) + x * 0.06;
export const bigRiverN = (x: number) => 446 + 2.5 * Math.sin(x * 0.06);
/** The wet sand along Big River, on the inland side of the highway bridge. */
export const BEACH = { x: 29, n: 455.5, rx: 17, rn: 6.4 };

/** Offshore rocks: x, n, radius, height. */
export const ROCKS: [number, number, number, number][] = [
  [-11, 243, 1.9, 2.6], [-23, 252, 1.8, 3.4], [-19, 257.5, 1.8, 4.4], [-27, 261, 3, 5.4], [-19, 268, 2, 2.6], [-31, 247, 2, 2.2], [-14.5, 247.5, 1.2, 1.8],
  [-24, 240, 1.5, 1.8], [-35, 256, 1.6, 2.6], [-20, 278, 2.4, 3.6], [-18, 200, 1.8, 2.8], [-14, 192, 1.2, 1.7],
  [38, -46, 5.2, 3.4], [44, -48, 3, 2.4], [-36, 486, 1.8, 2.8], [-44, 492, 2.6, 4], [-18, 26, 2, 3], [-20, 38, 1.5, 2.4],
];

/** Rocks modelled on their own that the surf should still break around: x, n, half length, half depth, turn. */
const REEFS: [number, number, number, number, number][] = [[-31, 377, 12, 4.6, 2.37], [-15.2, 379, 2.7, 2.2, 0], [-40.5, 470, 8.2, 4.6, -0.84], [-52, 463, 2.1, 1.7, 0], [-50, 480, 2.6, 2.1, 0], [-56, 473, 1.6, 1.3, 0]];
/** Distance out from the nearest of them, as a negative depth. */
function reef(x: number, n: number) {
  let d = -24;
  for (const [rx, rn, a, b, turn] of REEFS) {
    const c = Math.cos(turn), s = Math.sin(turn);
    const u = (x - rx) * c - (rn - n) * s, w = (x - rx) * s + (rn - n) * c;
    d = Math.max(d, Math.min(0, (1 - Math.hypot(u / a, w / b)) * Math.min(a, b) * 1.6));
  }
  return d;
}

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = smooth(0, 1, x - xi);
  const v = smooth(0, 1, y - yi);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
const fbm = (x: number, y: number) => noise(x, y) * 0.6 + noise(x * 2.1 + 7, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3 + 3) * 0.12;

/** Roughly how far inside the land we are; negative is water. */
function inland(x: number, n: number) {
  const ripple = (noise(x * 0.35, n * 0.35) - 0.5) * 2.4;
  const marin = Math.min(x - shore(n), (n - 3) * 0.9) + ripple * smooth(4, 14, Math.abs(x - roadX(n)) + (n > 8 ? 10 : 0));
  const wide = smooth(-25, -95, n) * 20;
  // East of the Marina the land stops and the bay begins
  const bayside = lerp(26 + wide, 10.5, smooth(-118, -106, n));
  const city = Math.min(x + 18 + wide, -25 - n, bayside - x) + ripple * 0.6;
  let d = Math.max(marin, city);
  // San Francisco Bay, east of the Marin hills
  if (n < 48) d = Math.min(d, n > -14 ? 14 + Math.max(0, n - 8) * 1.4 - x : d);
  // Bodega harbour and its headland
  if (n > 146 && n < 194) {
    d = Math.max(d, 9 - Math.hypot(x + 21, (n - 178) * 1.1) + ripple * 0.5);
    d = Math.min(d, Math.hypot(x + 3, (n - 167) * 0.8) - 10.5);
  }
  if (n > 205 && n < 240) d = Math.min(d, Math.abs(n - riverN(x)) - 3 - smooth(4, -8, x) * 2.4);
  if (n > 433 && n < 459) d = Math.min(d, Math.abs(n - bigRiverN(x)) - 3.4 - smooth(4, -6, x) * 1.2 - smooth(10, 20, x) * 1.8);
  return d;
}

/** Land height above the sea at a point. */
export function landHeight(x: number, n: number) {
  const d = inland(x, n);
  let h: number;
  if (d <= 0) h = d;
  else if (n < -26) {
    // The city: every block climbs and drops with the street
    const off = Math.abs(x - roadX(n));
    h = 0.05 + smooth(0, 3 + roadY(n) * 0.7, d) * (roadY(n) - 0.3 + smooth(16, 40, off) * 4 * fbm(x * 0.06, n * 0.05));
    h += 13 * (1 - smooth(4, 22, Math.hypot(x + 42, n + 165)));
  }
  else {
    const top = cliff(n);
    const steep = top > 3 ? 1.6 : 5;
    h = 0.05 + top * smooth(0, steep, d);
    const east = smooth(8, 40, x - roadX(n));
    const wild = smooth(3, 16, d);
    h += hillHeight(n) * wild * (east * (0.25 + 0.95 * fbm(x * 0.045, n * 0.04)) + 0.1 * smooth(4, 12, Math.abs(x - roadX(n))) * (x > roadX(n) ? 1 : 0.15) * noise(x * 0.12, n * 0.12));
    const off = Math.abs(x - roadX(n));
    h = lerp(roadY(n) - 0.3, h, smooth(1.5, 6.5, off));
  }
  // Big River: the hill comes down to a flat of sand
  if (n > 440 && n < 470) {
    const e = Math.hypot((x - BEACH.x) / BEACH.rx, (n - BEACH.n) / BEACH.rn);
    h = lerp(0.35, h, smooth(1, 1.45, e));
  }
  for (const [rx, rn, r, rh] of ROCKS) {
    if (Math.abs(n - rn) > 6 || Math.abs(x - rx) > 6) continue;
    const e = 1 - Math.hypot(x - rx, n - rn) / (r * (0.85 + 0.35 * noise(x * 1.7, n * 1.7)));
    if (e > -0.6) h = Math.max(h, e > 0 ? 0.05 + rh * Math.min(1, e * 1.9) : e * 4);
  }
  return h;
}

/** Shared by everything that unfolds: how far north the map has been opened. */
export const unfold = { value: -200 };
export const UNFOLD_LENGTH = 24;

/** 0 flat, 1 standing, with a little overshoot like stiff card. */
export function unfolded(n: number) {
  const k = clamp((unfold.value - n) / UNFOLD_LENGTH);
  return k >= 1 ? 1 : 1 - Math.pow(1 - k, 3) * Math.cos(k * 7.5);
}
const UNFOLD_GLSL = /* glsl */ `
  uniform float uFold;
  float unfolded(float n){
    float k = clamp((uFold - n) / ${UNFOLD_LENGTH.toFixed(1)}, 0., 1.);
    return 1. - pow(1. - k, 3.) * cos(k * 7.5);
  }
`;

/** Makes a material fold flat ahead of the car. Works for plain and instanced meshes. */
export function foldable<T extends THREE.Material>(mat: T, kind: "land" | "standing"): T {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uFold = unfold;
    s.vertexShader = UNFOLD_GLSL + s.vertexShader.replace(
      "#include <begin_vertex>",
      kind === "land"
        ? `vec3 transformed = position; transformed.y *= unfolded(-position.z);`
        : `vec3 transformed = position;
           vec3 root = instanceMatrix[3].xyz;
           float k = unfolded(-root.z);
           float lean = (1. - k) * 1.5;
           transformed.yz = vec2(position.y * cos(lean) - position.z * sin(lean), position.y * sin(lean) + position.z * cos(lean));
           transformed.y -= root.y * (1. - k) / length(instanceMatrix[1].xyz);`,
    );
  };
  mat.customProgramCacheKey = () => `fold-${kind}`;
  return mat;
}
export function foldableShadow(mesh: THREE.Mesh, kind: "land" | "standing") {
  mesh.customDepthMaterial = foldable(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), kind);
}

const X0 = -76;
const X1 = 78;
const N0 = -215;
const N1 = 530;
const STEP = 0.8;
export const LAND = { X0, X1, N0, N1 };

const col = (hex: string) => new THREE.Color(hex);
const PAL = {
  sand: col("#efd9a7"),
  wet: col("#86847f"),
  street: [col("#e6d6b4"), col("#dccaa6"), col("#eedfc2")],
  stone: [col("#b98a5c"), col("#a77a52"), col("#c59a6b")],
  dark: [col("#5a4a48"), col("#6a5650")],
  grass: [col("#7fae5c"), col("#6ea159"), col("#92bb66"), col("#5f9355")],
  forest: [col("#3f7d53"), col("#35704d"), col("#4b8a58"), col("#2d6446")],
  gold: [col("#c9b262"), col("#b9a55b"), col("#d6c273")],
  high: [col("#a9c77a"), col("#bcd28a")],
};

function sheetColor(level: number, x: number, n: number, out: THREE.Color) {
  const y = level * STEP;
  if (level === 0) return out.copy(x > 11 && n > 438 && n < 470 ? PAL.wet : PAL.sand);
  const rock = ROCKS.some(([rx, rn, r]) => Math.hypot(x - rx, n - rn) < r + 1.4);
  if (rock) return out.copy(PAL.dark[level % 2]);
  if (level < 3 && Math.hypot((x - BEACH.x) / BEACH.rx, (n - BEACH.n) / BEACH.rn) < 1.12) return out.copy(PAL.wet);
  if (n < -86) return out.copy(x < -28 || (n > -106 && x > 1.5) ? PAL.grass[level % 4] : PAL.street[level % 3]);
  // The river valley behind the highway is wooded right down to the water
  if (x > 13 && n > 428 && n < 476 && y < cliff(n) + 1) return out.copy(PAL.forest[level % 4]);
  if (y < cliff(n) - 1.1) return out.copy(PAL.stone[level % 3]);
  const wood = Math.max(smooth(284, 300, n) * (1 - smooth(356, 372, n)), smooth(14, 26, x - roadX(n)) * smooth(424, 436, n));
  const dry = smooth(150, 180, n) * (1 - smooth(270, 290, n)) * 0.45 + smooth(-10, 10, n) * (1 - smooth(50, 80, n)) * 0.3;
  out.copy(PAL.grass[level % 4]).lerp(PAL.gold[level % 3], dry).lerp(PAL.forest[level % 4], wood);
  if (y > 11) out.lerp(PAL.high[level % 2], 0.6 * (1 - wood));
  return out;
}

/** Cut every contour sheet with a filled marching-squares pass. */
export function makeLand() {
  const w = X1 - X0 + 1;
  const rows = N1 - N0 + 1;
  const grid = new Float32Array(w * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < w; i++) {
    const edge = Math.min(i, w - 1 - i, j, rows - 1 - j);
    // Keep the strip's own cut edge tidy
    grid[j * w + i] = edge === 0 ? Math.min(landHeight(X0 + i, N0 + j), 0.2) : landHeight(X0 + i, N0 + j);
  }

  const group = new THREE.Group();
  const mat = foldable(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), "land");
  const CHUNK = 40;
  const c = new THREE.Color();
  const edgeC = new THREE.Color();
  const white = col("#fff6e2");
  const px = new Float32Array(8);
  const pn = new Float32Array(8);

  for (let start = 0; start < rows - 1; start += CHUNK) {
    const pos: number[] = [];
    const nor: number[] = [];
    const colr: number[] = [];
    const push = (x: number, y: number, n: number, nx: number, ny: number, nz: number, k: THREE.Color) => {
      pos.push(x, y, -n);
      nor.push(nx * 127, ny * 127, nz * 127);
      colr.push(k.r * 255, k.g * 255, k.b * 255);
    };
    for (let j = start; j < Math.min(rows - 1, start + CHUNK); j++) for (let i = 0; i < w - 1; i++) {
      const h = [grid[j * w + i], grid[j * w + i + 1], grid[(j + 1) * w + i + 1], grid[(j + 1) * w + i]];
      const lo = Math.min(...h);
      const hi = Math.max(...h);
      if (hi <= 0) continue;
      const first = Math.max(0, Math.floor(lo / STEP));
      for (let level = first; level * STEP < hi; level++) {
        const cut = level * STEP + 0.001;
        // Hidden completely by the sheet above
        if (lo > cut + STEP) continue;
        const cx = [0, 1, 1, 0];
        const cn = [0, 0, 1, 1];
        let count = 0;
        const crossing: number[] = [];
        for (let k = 0; k < 4; k++) {
          const m = (k + 1) % 4;
          const inA = h[k] > cut;
          const inB = h[m] > cut;
          if (inA) { px[count] = cx[k]; pn[count++] = cn[k]; }
          if (inA !== inB) {
            const t = (cut - h[k]) / (h[m] - h[k]);
            px[count] = lerp(cx[k], cx[m], t);
            pn[count] = lerp(cn[k], cn[m], t);
            crossing.push(count++);
          }
        }
        if (count < 3) continue;
        const X = X0 + i;
        const N = N0 + j;
        const y = level * STEP + 0.12;
        sheetColor(level, X, N, c);
        for (let k = 1; k < count - 1; k++) {
          push(X + px[0], y, N + pn[0], 0, 1, 0, c);
          push(X + px[k], y, N + pn[k], 0, 1, 0, c);
          push(X + px[k + 1], y, N + pn[k + 1], 0, 1, 0, c);
        }
        // The cut edge shows the paler core of the card
        edgeC.copy(c).lerp(white, 0.34);
        for (let q = 0; q + 1 < crossing.length; q += 2) {
          const a = crossing[q];
          const b = crossing[q + 1];
          const ax = X + px[a], an = N + pn[a], bx = X + px[b], bn = N + pn[b];
          // Outward is downhill
          const gx = h[1] + h[2] - h[0] - h[3];
          const gn = h[2] + h[3] - h[0] - h[1];
          const gl = Math.hypot(gx, gn) || 1;
          const nx = -gx / gl;
          const nz = gn / gl;
          const y0 = level === 0 ? -0.6 : y - STEP;
          push(ax, y, an, nx, 0, nz, edgeC); push(bx, y, bn, nx, 0, nz, edgeC); push(ax, y0, an, nx, 0, nz, edgeC);
          push(bx, y, bn, nx, 0, nz, edgeC); push(bx, y0, bn, nx, 0, nz, edgeC); push(ax, y0, an, nx, 0, nz, edgeC);
        }
      }
    }
    if (!pos.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(nor), 3, true));
    g.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(colr), 3, true));
    const m = new THREE.Mesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    foldableShadow(m, "land");
    group.add(m);
  }

  const bytes = new Uint8Array(w * rows);
  for (let i = 0; i < grid.length; i++) bytes[i] = clamp((Math.max(grid[i], reef(X0 + (i % w), N0 + Math.floor(i / w))) + 24) / 25) * 255;
  const depth = new THREE.DataTexture(bytes, w, rows, THREE.RedFormat);
  depth.unpackAlignment = 1;
  depth.magFilter = depth.minFilter = THREE.LinearFilter;
  depth.needsUpdate = true;
  return { group, depth };
}

/** The sea: overlapping paper bands that lap at the shore, cut in the shader. */
export function makeSea(depth: THREE.Texture) {
  const uniforms = {
    uDepth: { value: depth },
    uTime: { value: 0 },
    uStorm: { value: 0 },
    uBox: { value: new THREE.Vector4(X0, N0, X1 - X0, N1 - N0) },
  };
  const mat = new THREE.MeshLambertMaterial({ color: "#ffffff" });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = "varying vec3 vW;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vW = (modelMatrix * vec4(position,1.)).xyz;");
    s.fragmentShader = /* glsl */ `
      varying vec3 vW;
      uniform sampler2D uDepth; uniform float uTime, uStorm; uniform vec4 uBox;
      float shoreDist(vec2 p){
        // Past the cut-out strip: the ocean coast carries on, and the bay sits behind the city
        vec2 hi = uBox.xy + uBox.zw;
        if (p.x > hi.x - 1. || p.y < uBox.y + 1. || p.y > hi.y - 1.) {
          float ragged = 9.*sin(p.y*.035) + 5.*sin(p.y*.09 + 2.);
          float ocean = p.y > 0. ? -12. + ragged - p.x : -38. + ragged - p.x;
          float inner = p.y > uBox.y + 1. ? 1e3 : p.x - 46. - ragged * .5;
          float bay = min(min(min(p.y + 330., 46. - p.y), 168. + ragged - .12*p.y - p.x), inner);
          return max(max(ocean, bay) * .7, -1.);
        }
        vec2 uv = (p - uBox.xy) / uBox.zw;
        float d = 24. - texture2D(uDepth, clamp(uv, 0.002, .998)).r * 25.;
        return d + max(0., uBox.x - p.x) ;
      }
      float wob(vec2 p){
        return .55*sin(p.x*.42 + p.y*.6 + uTime*.7) + .4*sin(p.y*.95 - uTime*.9 + p.x*.23) + .2*sin(p.x*1.9 - p.y*1.3 + uTime*.6);
      }
      // 5 is foam, 0 is the deepest sheet
      float sheet(vec2 p){
        float d = shoreDist(p) + wob(p);
        float surf = mix(.75, 6.5, uStorm) + mix(.35, 1.6, uStorm) * sin(uTime*.8 + p.y*.16);
        float far = 9. + 3.*sin(p.y*.06 + 1.);
        if (d < surf) return 5.;
        if (d < surf + 1.7) return 4.;
        if (d < surf + 4.6) return 3.;
        if (d < surf + far) return 2.;
        float swell = sin(p.x*.16 + 1.4*sin(p.y*.05) + uTime*.12) ;
        return swell > .35 ? 1. : 0.;
      }
      vec3 paper(float i){
        if (i > 4.5) return vec3(.955,.975,.96);
        if (i > 3.5) return vec3(.42,.745,.74);
        if (i > 2.5) return vec3(.155,.545,.585);
        if (i > 1.5) return vec3(.07,.39,.47);
        if (i > .5) return vec3(.045,.30,.395);
        return vec3(.035,.255,.35);
      }
    ` + s.fragmentShader.replace("#include <color_fragment>", /* glsl */ `
      vec2 p = vec2(vW.x, -vW.z);
      float i = sheet(p);
      float up = max(sheet(p + vec2(-.28, .3)), sheet(p + vec2(-.14, .15)));
      vec3 c = paper(i);
      c *= up > i + .5 ? .74 : 1.;
      // Thin white crests rolling in
      float d = shoreDist(p) + wob(p);
      float roll = fract(d / 3.4 + uTime * .16);
      float broken = smoothstep(.1, .5, sin(p.y*.55 + floor(d/3.4 + uTime*.16)*2.3));
      if (i > 1.5 && i < 4.5 && roll < .07 && broken > .5) c = vec3(.93,.97,.96);
      // Beyond the cut-out coast the land is flat paper with contour lines
      vec2 far = uBox.xy + uBox.zw;
      if (shoreDist(p) < .05 && (p.x > far.x - 1.5 || p.y < uBox.y + 1.5 || p.y > far.y - 1.5)) {
        float hill = 4.*sin(p.x*.021+1.)*sin(p.y*.017) + 2.*sin(p.x*.05+p.y*.031) + sin(p.y*.09-p.x*.04);
        float dry = smoothstep(-.4, 1., sin(p.x*.012 + 1.3*sin(p.y*.008)) + .3*sin(p.y*.02));
        vec3 field = mix(vec3(.235,.41,.15), vec3(.60,.50,.24), dry);
        c = field * mix(.8, 1., smoothstep(.03, .07, abs(fract(hill * .8) - .5)));
      }
      diffuseColor.rgb = c;
    `);
  };
  const geo = new THREE.PlaneGeometry(2600, 2300, 180, 160).rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0.02, -150);
  mesh.receiveShadow = true;
  return { mesh, uniforms };
}

/** The road deck, with a skirt so it reads as a thick strip of card. */
export function makeRoad(from: number, to: number, fold = true) {
  const g = new THREE.Group();
  const strip = (half: number, lift: number, skirt: number, color: string, dash = false) => {
    const pos: number[] = [];
    const nor: number[] = [];
    const quad = (a: number[], b: number[], c: number[], d: number[], n: number[]) => {
      for (const v of [a, b, c, b, d, c]) pos.push(...v);
      for (let i = 0; i < 6; i++) nor.push(...n);
    };
    const edge = (n: number, off: number, y: number) => {
      const h = roadHeading(n);
      return [roadX(n) + Math.cos(h) * off, roadY(n) + y, -n - Math.sin(h) * off];
    };
    const S = 0.75;
    for (let n = from; n < to; n += S) {
      if (dash && Math.round(n / S) % 4 > 1) continue;
      const m = Math.min(to, n + S);
      quad(edge(n, -half, lift), edge(n, half, lift), edge(m, -half, lift), edge(m, half, lift), [0, 1, 0]);
      if (skirt) {
        quad(edge(n, -half, lift), edge(m, -half, lift), edge(n, -half, -skirt), edge(m, -half, -skirt), [-1, 0, 0]);
        quad(edge(n, half, lift), edge(m, half, lift), edge(n, half, -skirt), edge(m, half, -skirt), [1, 0, 0]);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    const mesh = new THREE.Mesh(geo, fold ? foldable(new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }), "land") : new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
    mesh.receiveShadow = true;
    mesh.castShadow = !!skirt;
    if (skirt && fold) foldableShadow(mesh, "land");
    g.add(mesh);
  };
  strip(1.55, 0.02, 0.9, "#f6ecd6");
  strip(1.3, 0.05, 0, "#56616f");
  strip(0.05, 0.08, 0, C.butter, true);
  return g;
}

/** The way we came, drawn over the map like a marker pen. */
export function makeRoute(from: number, to: number, dotted = false) {
  const pos: number[] = [];
  const S = 1.5;
  const half = 4.2;
  for (let n = from, i = 0; n < to; n += S, i++) {
    const edge = (m: number, off: number) => {
      const h = roadHeading(m);
      return [roadX(m) + Math.cos(h) * off, roadY(m) + 0.4, -m - Math.sin(h) * off];
    };
    const a = edge(n, -half), b = edge(n, half), c = edge(n + S, -half), d = edge(n + S, half);
    if (dotted && i % 8 > 3) pos.push(...a, ...a, ...a, ...a, ...a, ...a);
    else pos.push(...a, ...b, ...c, ...b, ...d, ...c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#e2401c", depthTest: false, transparent: true, fog: false, side: THREE.DoubleSide }));
  mesh.renderOrder = 5;
  mesh.frustumCulled = false;
  /** Draw it as far as `n`, at strength `k`. */
  const update = (n: number, k: number) => {
    mesh.visible = k > 0.01;
    (mesh.material as THREE.MeshBasicMaterial).opacity = k;
    geo.setDrawRange(0, Math.max(0, Math.floor((n - from) / S)) * 6);
  };
  return { mesh, update };
}

/** The road home on the map: inland from Mendocino, down the valley, over the bridge, out to the beach. */
const HOME = new THREE.CatmullRomCurve3(([[-4, 471], [10, 447], [34, 424], [66, 376], [90, 322], [94, 280], [92, 246], [84, 196], [68, 146], [40, 80], [9, 30], [0, -12], [-2, -62], [-24, -98], [-44, -126], [-47, -150]] as const).map(([x, n]) => new THREE.Vector3(x, 6, -n)), false, "centripetal");
/** How far along it Healdsburg and the bridge are. */
export const HOME_AT = { healdsburg: 0.36, bridge: 0.77 };
export function makeWayHome() {
  const N = 260;
  const pos: number[] = [];
  const edge = (i: number, off: number) => {
    const at = HOME.getPointAt(i / N);
    const to = HOME.getTangentAt(i / N);
    return [at.x - to.z * off, at.y, at.z + to.x * off];
  };
  for (let i = 0; i < N; i++) {
    const a = edge(i, -4.2), b = edge(i, 4.2), c = edge(i + 1, -4.2), d = edge(i + 1, 4.2);
    pos.push(...a, ...b, ...c, ...b, ...d, ...c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const mat = new THREE.MeshBasicMaterial({ color: "#ffcf3f", depthTest: false, transparent: true, fog: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;
  const update = (k: number, strength: number) => {
    mesh.visible = strength > 0.01 && k > 0;
    mat.opacity = strength;
    geo.setDrawRange(0, Math.floor(k * N) * 6);
  };
  return { mesh, update };
}
