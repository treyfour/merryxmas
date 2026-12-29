import * as THREE from "three";
import { C, seeded, standee } from "./paper";
import { heading, scatter, type Track } from "./path";
import { TREES } from "./trees";

const TONES = ["#a5533a", "#8a6245", "#3b7a5c", "#b5603f", "#357055", "#99573d"];

/** One sheet of the tunnel book: trunks and boughs with an arch cut through. */
function arch(i: number) {
  return standee(22, 14, (p) => {
    const r = seeded(30 + i);
    p.poly(TONES[i], [[-10.8, 0], [10.8, 0], [10.8, 13.4], [-10.8, 13.4]]);
    const edge: [number, number][] = [];
    for (let k = 0; k <= 26; k++) {
      const a = Math.PI * (k / 26);
      const j = 1 + Math.sin(k * 2.3 + i) * 0.045 + (r() - 0.5) * 0.03;
      edge.push([Math.cos(a) * 5.4 * j, Math.max(-0.3, Math.sin(a) * 9.2 * j)]);
    }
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
}

/** Highway 128 through the redwoods, between `from` and `to` along a road. */
export function makeRedwoods(at: Track, from: number, to: number) {
  const g = new THREE.Group();
  TONES.forEach((_, i) => {
    const frame = arch(i);
    const s = from + 38 + i * 5;
    frame.position.set(at(s), -0.3, -s);
    frame.rotation.y = heading(at, s);
    g.add(frame);
  });
  const rnd = seeded(42);
  const trees: Parameters<typeof scatter>[1] = [];
  for (let i = 0; i < 230; i++) {
    const s = from + rnd() * (to - from);
    trees.push([at(s) + (rnd() < 0.5 ? -1 : 1) * (4.7 + Math.pow(rnd(), 1.4) * 32), s, 0.74 + rnd() * 0.42, rnd() * 6.3]);
  }
  const ferns: typeof trees = [];
  for (let i = 0; i < 420; i++) {
    const s = from + rnd() * (to - from + 6);
    ferns.push([at(s) + (rnd() < 0.5 ? -1 : 1) * (2.2 + rnd() * 11), s, 0.9 + rnd() * 0.5, rnd() * 6.3]);
  }
  g.add(scatter(TREES.redwood(), trees), scatter(TREES.fern(), ferns));

  // Shafts of light between the trunks
  const shaft = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 v;void main(){float a=smoothstep(0.,.35,v.y)*smoothstep(0.,.02,v.x)*smoothstep(1.,.98,v.x);gl_FragColor=vec4(vec3(1.,.86,.55)*a*.1,1.);}",
  });
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1 + (i % 3) * 0.7, 20), shaft);
    const s = from + 30 + i * ((to - from - 34) / 9);
    m.position.set(at(s) + Math.sin(i * 2.1) * 7, 8, -s);
    m.rotation.set(0, 0.3, 0.5);
    g.add(m);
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
  const home = to - 14;
  slug.position.set(at(home) - 1.9, 0.08, -home);
  g.add(slug);
  return { group: g, update: (t: number) => { slug.scale.x = 1 + Math.sin(t * 1.6) * 0.07; } };
}
