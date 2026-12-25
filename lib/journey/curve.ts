import * as THREE from "three";

/**
 * From map height the coast takes its true lean: north-west, all the way to
 * Mendocino. Pairs of [north, how far that slides west or east].
 */
const LEAN: [n: number, x: number][] = [
  [-900, 420], [-420, 130], [-215, 14], [-150, 0], [0, -8], [84, -72], [166, -104], [254, -134], [345, -236], [400, -300], [431, -322], [520, -345], [640, -430], [1000, -560],
];
const slope = (i: number) => (LEAN[i + 1][1] - LEAN[i][1]) / (LEAN[i + 1][0] - LEAN[i][0]);
/** The slide at `n` seen from height `y`. The shader below does the same sum. */
export function lean(n: number, y: number) {
  const t = Math.min(1, Math.max(0, (y - 90) / 330));
  let x = LEAN[0][1];
  for (let i = 0; i < LEAN.length - 1; i++) x += slope(i) * Math.min(LEAN[i + 1][0] - LEAN[i][0], Math.max(0, n - LEAN[i][0]));
  return x * t * t * (3 - 2 * t);
}
const LEAN_GLSL = LEAN.slice(0, -1).map(([n], i) => `${slope(i).toFixed(5)}*clamp(leanN-(${n.toFixed(1)}),0.,${(LEAN[i + 1][0] - n).toFixed(1)})`).join("+");

/**
 * Bends the world gently away from the camera, so the coast feels like it
 * wraps around a small planet. Nothing within 24 units is touched, which leaves
 * the card on the table flat. It fades out as the camera climbs to map height,
 * where the lean takes over.
 */
const BEND = /* glsl */ `
  if (projectionMatrix[2][3] < -.5) {
    float away = max(0., -mvPosition.z - 24.);
    mvPosition.xyz -= (viewMatrix * vec4(0., 1., 0., 0.)).xyz * away * away * .0016 * (1. - smoothstep(70., 200., cameraPosition.y));
    float leanK = smoothstep(90., 420., cameraPosition.y);
    if (leanK > 0.) {
      float leanN = -(cameraPosition.z + dot(viewMatrix[2].xyz, mvPosition.xyz));
      mvPosition.xyz += viewMatrix[0].xyz * leanK * (${LEAN[0][1].toFixed(1)}+${LEAN_GLSL});
    }
  }
  gl_Position = projectionMatrix * mvPosition;`;

export function installCurve() {
  const chunk = THREE.ShaderChunk.project_vertex;
  if (chunk.includes("float away")) return;
  THREE.ShaderChunk.project_vertex = chunk.replace("gl_Position = projectionMatrix * mvPosition;", BEND);
}
