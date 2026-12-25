import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C, card, seeded, smooth, solid, standee } from "./paper";
import { dog, gull, person } from "./drawings";
import { CITY, DOG } from "./people";
import { lamps, type Put, type Tick } from "./scenery";
import { box, paint } from "./shapes";

/** The bottom of the hill: a green, a yacht harbour strung with lights, and the bay. */
export function makeMarina(group: THREE.Group, put: Put, ticks: Tick[], displayFont: string) {
  const rnd = seeded(91);
  const painted = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

  // Two long docks with boats nosed in on both sides
  const wood = ["#b8966f", "#a88765", "#c2a17a"];
  for (const n of [-88, -73]) {
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 46; i++) parts.push(box(0.5, 0.12, 1.3, i * 0.55, 0, 0, wood[i % 3]));
    for (let i = 0; i < 9; i++) for (const z of [-0.7, 0.7]) parts.push(paint(new THREE.CylinderGeometry(0.12, 0.12, 1.9, 6).translate(i * 3.1, -0.1, z), "#6e5440"));
    put(solid(mergeGeometries(parts), painted()), 10.5, n, 0.7);
    for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
      if (rnd() < 0.12) continue;
      yacht(14 + i * 3.1, n + side * 2.9, side > 0 ? Math.PI / 2 : -Math.PI / 2, i + n);
    }
  }
  function yacht(x: number, n: number, ry: number, ph: number) {
    const g = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(-1.6, -0.5);
    s.lineTo(0.5, -0.55);
    s.quadraticCurveTo(1.5, -0.4, 2, 0);
    s.quadraticCurveTo(1.5, 0.4, 0.5, 0.55);
    s.lineTo(-1.6, 0.5);
    const hull = ["#fffdf6", "#2b6f86", "#fffdf6", "#c8452c", "#f3c14f"][Math.abs(Math.round(ph)) % 5];
    g.add(solid(new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false, curveSegments: 5 }).rotateX(-Math.PI / 2), card(hull)));
    g.add(solid(new THREE.BoxGeometry(1.3, 0.3, 0.6), card(C.white), -0.1, 0.75, 0));
    const h = 5 + rnd() * 1.8;
    g.add(solid(new THREE.CylinderGeometry(0.045, 0.06, h, 5), card("#e9e2d0"), 0.3, 0.6 + h / 2, 0));
    g.add(solid(new THREE.CylinderGeometry(0.1, 0.1, 1.7, 6).rotateZ(Math.PI / 2), card(["#3d8a8c", "#2d3350", "#e2502e"][Math.abs(Math.round(ph)) % 3]), -0.6, 1.35, 0));
    // Christmas lights up the stays; a little early in the season
    for (let i = 1; i < 7; i++) for (const end of [-1.5, 1.9]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 5), lamps.bulb);
      b.position.set(0.3 + (end - 0.3) * (i / 7), 0.6 + h * (1 - i / 7), 0);
      g.add(b);
    }
    const spot = put(g, x, n, 0, ry);
    ticks.push((t, carN) => {
      if (carN > 20) return;
      spot.position.y = Math.sin(t * 1.1 + ph) * 0.06;
      g.rotation.x = Math.sin(t * 0.9 + ph) * 0.035;
    });
  }

  // Alcatraz, out in the bay
  const rock = new THREE.Group();
  rock.add(
    solid(new THREE.BoxGeometry(6, 1.4, 2.2), card("#f0e4c8"), 0, 1.4, 0),
    solid(new THREE.BoxGeometry(6.3, 0.2, 2.5), card("#cdbb98"), 0, 2.15, 0),
    solid(new THREE.CylinderGeometry(0.32, 0.45, 3.4, 8), card(C.white), 3.9, 2.4, 0.4),
    solid(new THREE.SphereGeometry(0.34, 8, 6), lamps.bulb, 3.9, 4.25, 0.4),
  );
  put(rock, 38, -46, 2.2);

  // Somebody's kite over the green
  const kite = standee(2.4, 3.6, (p) => {
    p.poly(C.orange, [[0, 3.4], [0.8, 2.3], [0, 1.1], [-0.8, 2.3]], 0.04);
    p.poly(C.poppy, [[0, 3.4], [0.8, 2.3], [0, 2.3]], 0.02);
    p.line(C.teal, [[0, 1.1], [0.3, 0.75], [-0.1, 0.45], [0.2, 0.1]], 0.08, 0.02);
  }, { res: 80 });
  group.add(kite);
  const birds = Array.from({ length: 4 }, () => {
    const b = standee(1.6, 1, (p) => gull(p, 0, 0.5, 0.5), { res: 70 });
    group.add(b);
    return b;
  });
  ticks.push((t, carN) => {
    kite.visible = carN > -150 && carN < -70;
    kite.position.set(9 + Math.sin(t * 0.7) * 1.2, 6.6 + Math.sin(t * 1.1) * 0.6, 92);
    kite.rotation.z = Math.sin(t * 0.9) * 0.2 - 0.2;
    birds.forEach((b, i) => {
      b.visible = kite.visible;
      b.position.set(12 + i * 5 + Math.sin(t * 0.3 + i) * 4, 6 + i * 1.1 + Math.sin(t * 1.3 + i * 2) * 0.4, 84 - i * 6);
    });
  });

  // The rental desk, where the SUV is waiting
  const desk = new THREE.Group();
  desk.add(solid(new THREE.BoxGeometry(1.9, 1.7, 1.4), card("#fbf6ea"), 0, 0.85, 0), solid(new THREE.BoxGeometry(2.3, 0.14, 1.9), card(C.teal), 0, 1.75, 0.1), solid(new THREE.BoxGeometry(1.3, 0.7, 0.06), card("#2f4c5c"), 0, 1.05, 0.7), solid(new THREE.BoxGeometry(1.5, 0.08, 0.4), card("#c9a070"), 0, 0.68, 0.85));
  const sign = standee(3, 0.95, (p) => {
    p.rect(C.orange, -1.4, 0.08, 2.8, 0.76, 0.05, 0.1);
    p.text(C.white, "CAR RENTAL", 0, 0.46, 0.42, displayFont, 0.02);
  }, { res: 120 });
  sign.position.set(0, 1.8, 0.95);
  desk.add(sign);
  put(desk, 7.6, -107, 2.5, -0.5);

  // The two of us and Marley on the kerb, until the rental car is ready
  const us = standee(4.4, 2.4, (p) => {
    person(p, CITY[0], -1.2, 0.05, 1.1);
    person(p, CITY[1], 0.1, 0.05, 1.1, { wave: true });
    dog(p, DOG, 1.35, 0.05, 1);
  }, { res: 180 });
  const curb = put(us, 7.1, -99, 2.55, -0.12);
  ticks.push((_, carN, p) => {
    if (!curb.visible) return;
    const k = 1 - smooth(2.05, 2.1, p);
    us.rotation.x = -(1 - k) * 1.5;
    us.visible = k > 0.02;
  });
}
