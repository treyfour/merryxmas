import * as THREE from "three";
import { C, art, card, sheetMaterial, solid, standee } from "./paper";
import { person } from "./drawings";
import { makeLobster } from "./lobster";
import { CITY } from "./people";

function side(points: [number, number][], width: number, mat: THREE.Material) {
  const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 1 });
  g.translate(0, 0, -width / 2);
  // Profiles are drawn nose-right; cars in this world point down -z.
  g.rotateY(Math.PI / 2);
  return solid(g, mat);
}

export type Car = {
  group: THREE.Group;
  /** Call every frame with the time and how far the car has travelled. */
  update: (t: number, travelled: number, mood?: number) => void;
};

/** A folded-card car about 2.2 long, nose pointing down -z. */
export function makeCar(kind: "robotaxi" | "suv"): Car {
  const g = new THREE.Group();
  const shell = new THREE.Group();
  g.add(shell);
  const paint = card("#fbfbf8", kind === "robotaxi" ? { glow: 0.22 } : {});
  // You can see into the robotaxi, because the point is who isn't driving
  const glass = kind === "suv" ? card("#24465a") : new THREE.MeshLambertMaterial({ color: "#9fd3dc", transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide });
  const trim = card(kind === "robotaxi" ? "#d5dde0" : "#30363d");

  shell.add(side([[-1.1, 0.26], [1.1, 0.26], [1.12, 0.58], [0.98, 0.72], [0.45, 0.8], [-1.08, 0.82], [-1.14, 0.6]], 0.98, paint));
  shell.add(side(
    kind === "robotaxi"
      ? [[-1.0, 0.8], [0.62, 0.8], [0.24, 1.34], [-0.78, 1.36]]
      : [[-1.04, 0.8], [0.5, 0.8], [0.16, 1.24], [-0.98, 1.26]],
    0.8, glass));
  if (kind === "suv") {
    shell.add(solid(new THREE.BoxGeometry(0.86, 0.06, 1.2), paint, 0, 1.27, 0.4));
    for (const z of [0.05, 0.62]) shell.add(solid(new THREE.BoxGeometry(0.9, 0.44, 0.07), paint, 0, 1.03, z));
  } else {
    shell.add(solid(new THREE.BoxGeometry(0.88, 0.06, 1.02), paint, 0, 1.38, 0.27));
    for (const x of [-0.41, 0.41]) for (const z of [0.6, 0.76]) shell.add(solid(new THREE.BoxGeometry(0.05, 0.56, 0.06), paint, x, 1.08, z));
  }
  shell.add(solid(new THREE.BoxGeometry(1.08, 0.1, 0.1), trim, 0, 0.36, -1.13));
  shell.add(solid(new THREE.BoxGeometry(1.08, 0.1, 0.1), trim, 0, 0.36, 1.13));
  const lampGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.05, 12).rotateX(Math.PI / 2);
  for (const x of [-0.36, 0.36]) {
    shell.add(solid(lampGeo, card("#fff2c0", { glow: 0.8 }), x, 0.58, -1.14));
    shell.add(solid(lampGeo, card("#d43a2a", { glow: 0.5 }), x, 0.62, 1.16));
  }
  if (kind === "suv") {
    // Dark sills, grille and mirrors
    shell.add(solid(new THREE.BoxGeometry(1.06, 0.14, 2.1), trim, 0, 0.3, 0));
    shell.add(solid(new THREE.BoxGeometry(0.56, 0.22, 0.06), trim, 0, 0.58, -1.13));
    for (const x of [-0.56, 0.56]) shell.add(solid(new THREE.BoxGeometry(0.14, 0.1, 0.08), trim, x, 0.88, -0.42));
  }
  const wheels: THREE.Object3D[] = [];
  const tyre = new THREE.CylinderGeometry(0.25, 0.25, 0.16, 16).rotateZ(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.12, 0.12, 0.18, 6).rotateZ(Math.PI / 2);
  for (const x of [-0.5, 0.5])
    for (const z of [-0.68, 0.68]) {
      const w = new THREE.Group();
      w.add(solid(tyre, card("#22262e")), solid(hub, card("#dfe5e6")));
      w.position.set(x, 0.25, z);
      wheels.push(w);
      g.add(w);
    }

  let spinner: THREE.Object3D | null = null;
  let wheel: THREE.Object3D | null = null;
  let lobster: ReturnType<typeof makeLobster> | null = null;
  if (kind === "robotaxi") {
    // The spinning sensor dome is what makes it read as driverless
    shell.add(solid(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 16), card("#2a3036"), 0, 1.44, 0.2));
    spinner = new THREE.Group();
    spinner.add(solid(new THREE.CylinderGeometry(0.17, 0.19, 0.24, 14), card("#2a3036"), 0, 0.12, 0));
    spinner.add(solid(new THREE.BoxGeometry(0.2, 0.12, 0.06), card("#58d0c9", { glow: 0.6 }), 0, 0.13, 0.17));
    spinner.position.set(0, 1.48, 0.2);
    shell.add(spinner);
    // An empty front seat, a wheel that turns itself, and two passengers in the back
    for (const x of [-0.2, 0.2]) shell.add(solid(new THREE.BoxGeometry(0.26, 0.34, 0.08), card("#c9d3d6"), x, 0.86, 0.08), solid(new THREE.BoxGeometry(0.16, 0.11, 0.07), card("#c9d3d6"), x, 1.08, 0.09));
    wheel = new THREE.Group();
    wheel.add(solid(new THREE.TorusGeometry(0.125, 0.026, 6, 18), card("#20262c")), solid(new THREE.BoxGeometry(0.23, 0.035, 0.03), card("#20262c")), solid(new THREE.BoxGeometry(0.035, 0.12, 0.03), card("#58d0c9", { glow: 0.6 }), 0, -0.06, 0));
    const column = new THREE.Group();
    column.position.set(-0.2, 0.98, -0.27);
    column.rotation.x = -0.35;
    column.add(wheel);
    shell.add(column);
    const riders = standee(2.6, 2, (p) => {
      // Drawn from the front, so Mom sits on the kerb side
      person(p, CITY[0], -0.52, 0, 1);
      person(p, CITY[1], 0.52, 0.12, 1, { wave: true });
    }, { res: 130 });
    riders.scale.setScalar(0.4);
    riders.position.set(0, 0.7, 0.36);
    riders.rotation.y = Math.PI;
    const lit = riders.material as THREE.MeshLambertMaterial;
    lit.emissiveMap = lit.map;
    lit.emissive = new THREE.Color("#8a8a8a");
    shell.add(riders);
    for (const x of [-0.56, 0.56]) shell.add(solid(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 8), card("#2a3036"), x, 0.72, -0.72));
  } else {
    // Roof rack, wreath on the back, and a passenger
    for (const z of [0.05, 0.75]) shell.add(solid(new THREE.BoxGeometry(0.92, 0.05, 0.06), card("#6b4a33"), 0, 1.34, z));
    const wreath = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), sheetMaterial(art(1.2, 1.2, (p) => {
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * Math.PI * 2;
        p.disc(i % 2 ? C.pine : C.leaf, Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.15, undefined, 0.04);
      }
      p.poly(C.orange, [[0, -0.34], [-0.26, -0.2], [-0.26, -0.5]], 0.03);
      p.poly(C.orange, [[0, -0.34], [0.26, -0.2], [0.26, -0.5]], 0.03);
    }, { centered: true, res: 120 })));
    wreath.position.set(0, 0.84, 1.21);
    shell.add(wreath);
    lobster = makeLobster({ rim: true });
    lobster.group.scale.setScalar(0.4);
    lobster.group.position.set(0, 1.27, 0.4);
    shell.add(lobster.group);
  }

  const update = (t: number, travelled: number, mood = 1) => {
    for (const w of wheels) w.rotation.x = -travelled / 0.25;
    // Springs: a little bounce that follows the road, not the clock
    shell.position.y = Math.sin(travelled * 2.1) * 0.02 + Math.sin(travelled * 5.3) * 0.008;
    shell.rotation.x = Math.sin(travelled * 1.7) * 0.012;
    if (spinner) spinner.rotation.y = t * 5;
    if (wheel) wheel.rotation.z = Math.sin(t * 1.1) * 0.9 + Math.sin(t * 2.3) * 0.35;
    if (lobster) {
      lobster.wave(t, mood);
      lobster.group.rotation.x = 0.1 + Math.sin(travelled * 1.3) * 0.05;
    }
  };
  update(0, 0);
  return { group: g, update };
}
