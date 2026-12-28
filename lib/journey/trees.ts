import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { C } from "./paper";
import { paint } from "./shapes";

const cone = (r: number, h: number, y: number, color: string, sides = 7, twist = 0) =>
  paint(new THREE.ConeGeometry(r, h, sides).rotateY(twist).translate(0, y + h / 2, 0), color);
const trunk = (r0: number, r1: number, h: number, color: string, y = 0) =>
  paint(new THREE.CylinderGeometry(r0, r1, h, 7).translate(0, y + h / 2, 0), color);
const blob = (r: number, x: number, y: number, z: number, color: string, sy = 0.8) =>
  paint(new THREE.IcosahedronGeometry(r, 1).scale(1, sy, 1).translate(x, y, z), color);

export const TREES = {
  fir: () => mergeGeometries([
    trunk(0.1, 0.14, 0.8, C.bark),
    cone(1.0, 1.5, 0.5, "#2c6a4d", 7, 0), cone(0.8, 1.4, 1.25, "#357a57", 7, 0.4), cone(0.55, 1.3, 2.05, "#418a62", 7, 0.8),
  ]),
  cypress: () => mergeGeometries([
    trunk(0.12, 0.2, 1.5, "#7b5a48"),
    blob(0.95, 0.35, 1.9, 0, "#2f6650", 0.42), blob(0.8, 0.75, 2.3, 0.1, "#3b7a5c", 0.4), blob(0.55, 0.0, 2.45, -0.1, "#478a66", 0.4),
  ]),
  /** Tall and bare to the top, like the ones round the cabin. */
  pine: () => mergeGeometries([
    trunk(0.13, 0.27, 7.2, "#7d6152"), trunk(0.05, 0.08, 1.5, "#7d6152", 4.6).rotateZ(-0.1),
    blob(1.25, 0.4, 7.1, 0, "#2f6650", 0.5), blob(1.05, -0.7, 6.3, 0.3, "#3b7a5c", 0.42), blob(0.95, 0.9, 5.6, -0.3, "#357055", 0.4), blob(0.9, -0.1, 8, 0, "#478a66", 0.6),
  ]),
  bush: () => mergeGeometries([blob(0.5, 0, 0.2, 0, "#5d9657", 0.7), blob(0.34, 0.42, 0.14, 0.1, "#79ab60", 0.7), blob(0.3, -0.34, 0.14, 0.2, "#4b8453", 0.7)]),
  redwood: () => mergeGeometries([
    trunk(0.34, 0.9, 10.5, "#c4694a"), trunk(0.95, 1.25, 0.6, "#a9553a"),
    cone(2.1, 2.6, 7.0, "#245a45", 8, 0), cone(1.9, 2.6, 8.7, "#2c6a4d", 8, 0.4), cone(1.55, 2.6, 10.4, "#357a57", 8, 0.8), cone(1.1, 2.7, 12.2, "#418a62", 8, 1.2),
  ]),
  fern: () => mergeGeometries(Array.from({ length: 7 }, (_, i) =>
    paint(new THREE.ConeGeometry(0.1, 0.85, 3).translate(0, 0.4, 0).rotateZ(-0.95).rotateY((i / 7) * Math.PI * 2), i % 2 ? "#5fa35d" : "#4a8d54"))),
};
