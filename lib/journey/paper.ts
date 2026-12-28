import * as THREE from "three";

export const C = {
  white: "#fffdf6",
  ink: "#1b2a3c",
  orange: "#e2502e",
  orangeDark: "#b93a22",
  poppy: "#f8b62d",
  butter: "#fbd77a",
  pink: "#f29c8e",
  teal: "#157a86",
  aqua: "#6fc3c7",
  sky: "#a9dde0",
  sea: "#0e5a74",
  pine: "#1f5a46",
  leaf: "#4d8b55",
  moss: "#86ad5a",
  redwood: "#97452e",
  bark: "#6d3324",
  plum: "#54375c",
  night: "#1c2450",
  fog: "#e4ebee",
  sand: "#ecd3a0",
} as const;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Small seeded random, so the paper world is cut the same way every visit. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];

/**
 * A pair of scissors. Units are scene units with y pointing up and the origin
 * at the bottom centre of the sheet. Every shape is a separate piece of paper
 * with its own small shadow. `hole` cuts right through the sheet.
 */
export class Pen {
  constructor(
    readonly c: CanvasRenderingContext2D,
    readonly k: number,
    readonly silhouette: boolean,
  ) {}

  private paint(color: string, lift: number) {
    const { c, k } = this;
    if (!this.silhouette && lift > 0) {
      c.shadowColor = "rgba(20,28,48,.42)";
      c.shadowBlur = lift * k * 1.6;
      c.shadowOffsetX = lift * k * 0.5;
      c.shadowOffsetY = lift * k * 0.7;
    }
    c.fillStyle = color;
    c.fill();
    c.shadowColor = "transparent";
  }

  poly(color: string, pts: Pt[], lift = 0.05) {
    this.c.beginPath();
    pts.forEach(([x, y], i) => (i ? this.c.lineTo(x, y) : this.c.moveTo(x, y)));
    this.c.closePath();
    this.paint(color, lift);
  }

  rect(color: string, x: number, y: number, w: number, h: number, lift = 0.05, r = 0) {
    this.c.beginPath();
    if (r) this.c.roundRect(x, y, w, h, r);
    else this.c.rect(x, y, w, h);
    this.paint(color, lift);
  }

  disc(color: string, x: number, y: number, rx: number, ry = rx, lift = 0.05) {
    this.c.beginPath();
    this.c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    this.paint(color, lift);
  }

  /** Rounded-top doorway, window or arch. */
  arch(color: string, x: number, y: number, w: number, h: number, lift = 0.03) {
    this.archPath(x, y, w, h);
    this.paint(color, lift);
  }

  private archPath(x: number, y: number, w: number, h: number) {
    const { c } = this;
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.lineTo(x - w / 2, y + h - w / 2);
    c.arc(x, y + h - w / 2, w / 2, Math.PI, 0, true);
    c.lineTo(x + w / 2, y);
    c.closePath();
  }

  hole(x: number, y: number, w: number, h: number, round = true) {
    if (!this.silhouette) return;
    this.c.globalCompositeOperation = "destination-out";
    if (round) this.archPath(x, y, w, h);
    else {
      this.c.beginPath();
      this.c.rect(x - w / 2, y, w, h);
    }
    this.c.fillStyle = "#000";
    this.c.fill();
    this.c.globalCompositeOperation = "source-over";
  }

  /** A smooth ridge through the points, filled down to `base`. */
  ridge(color: string, pts: Pt[], base = 0, lift = 0.08) {
    const { c } = this;
    c.beginPath();
    c.moveTo(pts[0][0], base);
    c.lineTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const mx = (x0 + x1) / 2;
      c.bezierCurveTo(mx, y0, mx, y1, x1, y1);
    }
    c.lineTo(pts[pts.length - 1][0], base);
    c.closePath();
    this.paint(color, lift);
  }

  /** A row of overlapping discs: clouds, treetops, foam. */
  puffs(color: string, puffs: [number, number, number][], base?: number, lift = 0.08) {
    const { c } = this;
    c.beginPath();
    for (const [x, y, r] of puffs) {
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, Math.PI * 2);
    }
    if (base !== undefined) {
      const first = puffs[0];
      const last = puffs[puffs.length - 1];
      // Wound the same way as the discs, so overlaps fill instead of cutting holes
      c.moveTo(first[0], first[1]);
      c.lineTo(first[0], base);
      c.lineTo(last[0], base);
      c.lineTo(last[0], last[1]);
      c.closePath();
    }
    this.paint(color, lift);
  }

  line(color: string, pts: Pt[], width: number, lift = 0.03) {
    const { c, k } = this;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (!this.silhouette && lift > 0) {
      c.shadowColor = "rgba(20,28,48,.4)";
      c.shadowBlur = lift * k * 1.4;
      c.shadowOffsetY = lift * k * 0.6;
    }
    c.lineWidth = width;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = color;
    c.stroke();
    c.shadowColor = "transparent";
  }

  text(color: string, s: string, x: number, y: number, size: number, font: string, lift = 0.05, rot = 0) {
    const { c, k } = this;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(1, -1);
    // Set the type at a real pixel size; tiny fractional sizes render badly.
    c.scale(1 / k, 1 / k);
    c.font = `${size * k}px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (!this.silhouette && lift > 0) {
      c.shadowColor = "rgba(20,28,48,.4)";
      c.shadowBlur = lift * k;
      c.shadowOffsetY = lift * k * 0.6;
    }
    c.fillStyle = color;
    c.fillText(s, 0, 0);
    c.restore();
  }
}

let grain: HTMLCanvasElement | null = null;
/** Speckled, faintly fibrous paper. */
function grainTile() {
  if (grain) return grain;
  const rnd = seeded(7);
  grain = document.createElement("canvas");
  grain.width = grain.height = 256;
  const g = grain.getContext("2d")!;
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const dark = rnd() < 0.5;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = dark ? 0 : 255;
    img.data[i + 3] = rnd() * (dark ? 15 : 26);
  }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = rnd() < 0.5 ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.05)";
    g.beginPath();
    const x = rnd() * 256;
    const y = rnd() * 256;
    g.moveTo(x, y);
    g.quadraticCurveTo(x + rnd() * 10, y + rnd() * 10, x + rnd() * 22 - 11, y + rnd() * 22 - 11);
    g.stroke();
  }
  return grain;
}

export type Draw = (p: Pen) => void;
type ArtOptions = {
  /** Pixels per scene unit. */
  res?: number;
  /** Width of the white cut edge, in scene units. 0 for full-bleed sheets. */
  rim?: number;
  /** Paper colour behind full-bleed art. */
  ground?: string;
  /** Put the origin in the middle instead of at the bottom. */
  centered?: boolean;
};

/** Draws a sheet of cut paper and returns it as a texture. */
export function art(w: number, h: number, draw: Draw, o: ArtOptions = {}) {
  const res = o.res ?? 150;
  const rim = o.rim ?? 0.045;
  const W = Math.ceil(w * res);
  const H = Math.ceil(h * res);
  const layer = () => {
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const c = cv.getContext("2d")!;
    return { cv, c };
  };
  const place = (c: CanvasRenderingContext2D) =>
    c.setTransform(res, 0, 0, -res, W / 2, o.centered ? H / 2 : H);

  const out = layer();
  if (o.ground) {
    out.c.fillStyle = o.ground;
    out.c.fillRect(0, 0, W, H);
  } else {
    const cut = layer();
    place(cut.c);
    draw(new Pen(cut.c, res, true));
    const r = rim * res;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      out.c.drawImage(cut.cv, Math.cos(a) * r, Math.sin(a) * r);
    }
    out.c.drawImage(cut.cv, 0, 0);
    out.c.globalCompositeOperation = "source-in";
    out.c.fillStyle = C.white;
    out.c.fillRect(0, 0, W, H);
    out.c.globalCompositeOperation = "source-atop";
  }
  out.c.save();
  place(out.c);
  draw(new Pen(out.c, res, false));
  out.c.restore();
  out.c.fillStyle = out.c.createPattern(grainTile(), "repeat")!;
  out.c.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(out.cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function sheetMaterial(map: THREE.Texture) {
  return new THREE.MeshLambertMaterial({
    map,
    alphaTest: 0.5,
    alphaToCoverage: true,
    side: THREE.DoubleSide,
  });
}

/** A free-standing cut-out whose bottom edge sits at the group's origin. */
export function standee(w: number, h: number, draw: Draw, o: ArtOptions = {}) {
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, sheetMaterial(art(w, h, draw, o)));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

const cards = new Map<string, THREE.MeshLambertMaterial>();
/** Plain coloured card, shared between everything of that colour. */
export function card(color: string, o: { glow?: number; flat?: boolean } = {}) {
  const key = `${color}|${o.glow ?? 0}|${o.flat ?? true}`;
  let m = cards.get(key);
  if (!m) {
    m = new THREE.MeshLambertMaterial({
      color,
      flatShading: o.flat ?? true,
      side: THREE.DoubleSide,
    });
    if (o.glow) {
      m.emissive.set(color);
      m.emissiveIntensity = o.glow;
    }
    cards.set(key, m);
  }
  return m;
}

export function solid(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
