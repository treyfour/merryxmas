import * as THREE from "three";
import { C, art, seeded, sheetMaterial } from "./paper";

let made: { geo: THREE.BufferGeometry; mat: THREE.MeshLambertMaterial } | null = null;

/** A burst of white paper spray, 7 wide, that jumps up and drops back. */
export function makeSplash() {
  made ??= {
    geo: new THREE.PlaneGeometry(7, 6.4).translate(0, 3.2, 0),
    mat: sheetMaterial(art(7, 6.4, (p) => {
      const r = seeded(3);
      for (let i = 0; i < 9; i++) {
        const a = -0.95 + (i / 8) * 1.9;
        const L = 3.4 + r() * 1.7 - Math.abs(a) * 1.1;
        p.poly(i % 2 ? "#dff0ee" : C.white, [[-0.35 + a * 0.3, 0], [0.35 + a * 0.3, 0], [Math.sin(a) * L + 0.12, Math.cos(a) * L], [Math.sin(a) * L - 0.12, Math.cos(a) * L]], 0.06);
        p.disc(C.white, Math.sin(a) * (L + 0.25), Math.cos(a) * (L + 0.25), 0.2 + r() * 0.12, undefined, 0.05);
      }
      p.puffs(C.white, [[-1.1, 0.4, 0.55], [-0.4, 0.7, 0.7], [0.4, 0.7, 0.72], [1.1, 0.4, 0.55]], 0, 0.08);
    }, { res: 80, rim: 0.05 })),
  };
  // Spray catches the light even with the sun behind it
  made.mat.emissive.set("#ffffff");
  made.mat.emissiveMap = made.mat.map;
  made.mat.emissiveIntensity = 0.3;
  const m = new THREE.Mesh(made.geo, made.mat);
  m.castShadow = true;
  /** `phase` staggers the bursts, `size` scales them. Pass `on` false to hide it. */
  const update = (t: number, phase: number, size: number, on: boolean, tall = 1.2) => {
    const c = ((t * 0.27 + phase * 0.31) % 1) * 3;
    const k = c < 1 ? Math.sin(Math.min(1, c * 1.15) * Math.PI) : 0;
    m.visible = on && k > 0.01;
    m.scale.set((0.55 + k * 0.6) * size, Math.max(0.01, k * tall * size), size);
  };
  return { mesh: m, update };
}
