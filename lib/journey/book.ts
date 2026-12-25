import * as THREE from "three";
import { C, art, card, clamp, seeded, sheetMaterial, smooth, solid, type Draw } from "./paper";
import { makeLobster } from "./lobster";
import { makeCar } from "./vehicles";
import { SPREADS } from "./spreads";

export const PAGE_W = 5;
export const PAGE_D = 7;
const THICK = 0.05;

/**
 * One V-fold: the mechanism real pop-up books use. A sheet is creased down the
 * middle and glued to both pages along lines that angle away from the spine.
 * Open the pages and the crease is forced upright; close them and it lies flat.
 * We solve that geometry exactly, so the paper never stretches.
 */
class VFold {
  readonly left: THREE.Mesh;
  readonly right: THREE.Mesh;
  private m = new THREE.Matrix4();
  private dr = new THREE.Vector3();
  private dl = new THREE.Vector3();
  private crease = new THREE.Vector3();
  private n = new THREE.Vector3();

  constructor(parent: THREE.Object3D, readonly z: number, w: number, h: number, private sweep: number, draw: Draw) {
    const mat = sheetMaterial(art(w * 2, h, draw));
    const half = (x0: number, u0: number) => {
      const g = new THREE.PlaneGeometry(w, h);
      g.translate(x0 + w / 2, h / 2, 0);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) / 2);
      const m = new THREE.Mesh(g, mat);
      m.castShadow = m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      parent.add(m);
      return m;
    };
    this.left = half(-w, 0);
    this.right = half(0, 0.5);
  }

  /** Angles of the two pages, measured from flat on the right (0) to flat on the left (pi). */
  pose(right: number, left: number) {
    const a = Math.PI / 2 + this.sweep;
    const half = (left - right) / 2;
    const mid = (left + right) / 2;
    const g = Math.atan2(-Math.cos(a), Math.sin(a) * Math.max(1e-4, Math.cos(half)));
    this.dr.set(Math.sin(a) * Math.cos(right), Math.sin(a) * Math.sin(right), Math.cos(a));
    this.dl.set(Math.sin(a) * Math.cos(left), Math.sin(a) * Math.sin(left), Math.cos(a));
    this.crease.set(Math.sin(g) * Math.cos(mid), Math.sin(g) * Math.sin(mid), Math.cos(g));
    this.n.crossVectors(this.dr, this.crease).normalize();
    this.m.makeBasis(this.dr, this.crease, this.n).setPosition(0, 0, this.z);
    this.right.matrix.copy(this.m);
    this.dl.negate();
    this.n.crossVectors(this.dl, this.crease).normalize();
    this.m.makeBasis(this.dl, this.crease, this.n).setPosition(0, 0, this.z);
    this.left.matrix.copy(this.m);
  }
}

function pageMaterial(tex: THREE.Texture, half: 0 | 1) {
  const t = tex.clone();
  t.repeat.x = 0.5;
  t.offset.x = half * 0.5;
  return new THREE.MeshLambertMaterial({ map: t });
}

export type Book = ReturnType<typeof makeBook>;

export function makeBook(coverFont: string, displayFont: string) {
  const group = new THREE.Group();
  const paperEdge = card("#f4efe2");

  const pageArt = SPREADS.map((s) => art(PAGE_W * 2, PAGE_D, s.page, { ground: s.ground, centered: true, res: 120 }));
  const cover = art(PAGE_W, PAGE_D, (p) => {
    p.text("#15161a", "MERRY CHRISTMAS, MOM", 0, -2.62, 0.31, coverFont, 0);
  }, { ground: "#fdfcf8", centered: true, res: 150 });

  // Sheets: 0 is the cover, then one page between each pair of spreads.
  const sheets = SPREADS.map((_, i) => {
    const pivot = new THREE.Group();
    const geo = new THREE.BoxGeometry(PAGE_W, THICK, PAGE_D);
    geo.translate(PAGE_W / 2, -THICK / 2, 0);
    // Box faces: +x -x +y -y +z -z. Up while on the right; down once turned.
    const top = i === 0
      ? new THREE.MeshLambertMaterial({ map: cover })
      : pageMaterial(pageArt[i - 1], 1);
    const back = pageMaterial(pageArt[i], 0);
    // The underside of a box is mirrored top to bottom; turn it to match.
    const uv = geo.attributes.uv;
    for (let v = 12; v < 16; v++) uv.setXY(v, 1 - uv.getX(v), 1 - uv.getY(v));
    const m = new THREE.Mesh(geo, [paperEdge, paperEdge, top, back, paperEdge, paperEdge]);
    m.castShadow = m.receiveShadow = true;
    pivot.add(m);
    group.add(pivot);
    return { pivot, mesh: m };
  });
  // The last page stays put on the back board
  const last = new THREE.Mesh(
    new THREE.BoxGeometry(PAGE_W, THICK, PAGE_D),
    [paperEdge, paperEdge, pageMaterial(pageArt[SPREADS.length - 1], 1), paperEdge, paperEdge, paperEdge],
  );
  last.position.set(PAGE_W / 2, -THICK * (SPREADS.length + 1), 0);
  last.receiveShadow = true;
  last.castShadow = true;
  group.add(last);

  const spreads = SPREADS.map((s) => {
    const g = new THREE.Group();
    group.add(g);
    const folds = s.layers.map((l) => new VFold(g, l.z, l.w, l.h, (l.sweep * Math.PI) / 180, (p) => l.draw(p, displayFont)));
    return { g, folds };
  });

  // The lobster lies on the cover until the card opens
  const lobster = makeLobster();
  lobster.group.rotation.x = -Math.PI / 2;
  lobster.group.position.set(PAGE_W / 2, 0.045, 1.55);
  lobster.group.scale.setScalar(0.88);
  sheets[0].pivot.add(lobster.group);

  const taxi = makeCar("robotaxi");
  taxi.group.scale.setScalar(0.4);
  group.add(taxi.group);

  const finaleLobster = makeLobster({ rim: true, hat: true });
  finaleLobster.group.scale.setScalar(0.36);
  const finaleSpot = new THREE.Group();
  finaleSpot.add(finaleLobster.group);
  group.add(finaleSpot);

  const table = makeTable();
  group.add(table.group);

  const N = sheets.length;
  /**
   * `turned` counts sheets turned: 0 is closed, 1 is open at the first spread.
   */
  function update(turned: number, t: number) {
    const angle = sheets.map((_, i) => {
      const u = clamp(turned - i);
      return u * Math.PI;
    });
    sheets.forEach(({ pivot }, i) => {
      const u = angle[i] / Math.PI;
      pivot.rotation.z = angle[i];
      // Right-hand pile has the cover on top; the left-hand pile is the reverse
      const right = -THICK * i;
      const left = -THICK * (N - i);
      pivot.position.y = right + (left - right) * u + Math.sin(u * Math.PI) * 0.02;
    });
    spreads.forEach(({ g, folds }, i) => {
      const left = angle[i];
      const right = i + 1 < N ? angle[i + 1] : 0;
      g.visible = left - right > 0.03;
      if (!g.visible) return;
      g.position.y = -THICK * (i + 1) * (1 - left / Math.PI) * 0.5;
      for (const f of folds) f.pose(right, left);
    });
    const openness = (i: number) => {
      const left = angle[i];
      const right = i + 1 < N ? angle[i + 1] : 0;
      return smooth(0.86, 1, (left - right) / Math.PI);
    };

    lobster.wave(t, 0.7);
    lobster.group.visible = turned < 0.6;

    // The driverless ride, along the street in front of the houses
    const on = openness(0);
    taxi.group.visible = on > 0.01;
    if (on > 0.01) {
      const span = 8.6;
      const x = ((t * 0.95 + 3) % span) - span / 2;
      const edge = smooth(4.3, 3.7, Math.abs(x));
      taxi.group.position.set(x, 0.01, 2.2 - Math.sqrt(x * x + 0.3) * 0.36);
      taxi.group.rotation.y = -Math.PI / 2 + (0.36 * x) / Math.sqrt(x * x + 0.3);
      taxi.group.scale.setScalar(0.4 * on * Math.max(0.001, edge));
      taxi.update(t, t * 0.95 / 0.4);
    }
    const end = openness(N - 1);
    finaleSpot.visible = end > 0.01;
    if (finaleSpot.visible) {
      finaleSpot.position.set(0, 0, 2.75);
      finaleSpot.rotation.x = -(1 - end) * 1.5;
      finaleSpot.scale.setScalar(Math.max(0.001, end));
      finaleLobster.wave(t, 1.3);
    }
    // The first frames are just the card; the lights are saved for the end
    table.lights.visible = turned > 1;
    if (table.lights.visible) table.update(t);
  }
  return { group, update, table };
}

/** A plain dark tabletop, and a string of Christmas lights for the last page. */
function makeTable() {
  const group = new THREE.Group();
  const y = -THICK * (SPREADS.length + 1.5);
  const top = new THREE.Mesh(new THREE.CircleGeometry(70, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#17473d" }));
  top.position.y = y;
  top.receiveShadow = true;
  group.add(top);

  const lights = new THREE.Group();
  group.add(lights);
  const pts: THREE.Vector3[] = [];
  const rnd = seeded(5);
  const COUNT = 34;
  for (let i = 0; i <= COUNT; i++) {
    const a = (i / COUNT) * Math.PI * 1.5 + Math.PI * 0.75;
    const wob = Math.sin(i * 1.7) * 0.45 + rnd() * 0.4;
    pts.push(new THREE.Vector3(Math.sin(a) * (7.6 + wob), y + 0.05, Math.cos(a) * (5.6 + wob) - 0.2));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const wire = solid(new THREE.TubeGeometry(curve, 260, 0.03, 5), card("#0d2b25"));
  lights.add(wire);
  const colors = [C.orange, C.poppy, "#58c7c1", C.pink, "#fff0c2"];
  const mats = colors.map((c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.6 }));
  const bulb = new THREE.SphereGeometry(0.13, 10, 8).scale(1, 1, 1.6);
  const halo = new THREE.CircleGeometry(0.75, 24).rotateX(-Math.PI / 2);
  const halos = colors.map((c) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(c) }, k: { value: 0.4 } },
    vertexShader: "varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 v;uniform vec3 c;uniform float k;void main(){float d=smoothstep(.5,0.,length(v));gl_FragColor=vec4(c*d*d*k,1.);}",
  }));
  for (let i = 0; i < COUNT; i++) {
    const at = curve.getPoint((i + 0.5) / COUNT);
    const tan = curve.getTangent((i + 0.5) / COUNT);
    const b = solid(bulb, mats[i % colors.length], at.x + tan.z * 0.18, y + 0.12, at.z - tan.x * 0.18);
    b.rotation.y = Math.atan2(tan.z, -tan.x);
    lights.add(b);
    const h = new THREE.Mesh(halo, halos[i % colors.length]);
    h.position.set(b.position.x, y + 0.015, b.position.z);
    lights.add(h);
  }
  return {
    group,
    top,
    lights,
    update(t: number) {
      colors.forEach((_, i) => {
        const k = 0.7 + 0.3 * Math.sin(t * 1.4 + i * 1.3);
        mats[i].emissiveIntensity = k;
        halos[i].uniforms.k.value = k * 0.5;
      });
    },
  };
}
