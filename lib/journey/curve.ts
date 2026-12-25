import * as THREE from "three";

/**
 * Bends the world gently away from the camera, so the coast feels like it
 * wraps around a small planet. Nothing within 24 units is touched, which leaves
 * the card on the table flat. It fades out as the camera climbs to map height,
 * and the map view's long lens (fov < 25) opts out.
 */
const BEND = /* glsl */ `
  if (projectionMatrix[2][3] < -.5 && projectionMatrix[1][1] < 4.5) {
    float away = max(0., -mvPosition.z - 24.);
    mvPosition.xyz -= (viewMatrix * vec4(0., 1., 0., 0.)).xyz * away * away * .0016 * (1. - smoothstep(70., 200., cameraPosition.y));
  }
  gl_Position = projectionMatrix * mvPosition;`;

export function installCurve() {
  const chunk = THREE.ShaderChunk.project_vertex;
  if (chunk.includes("float away")) return;
  THREE.ShaderChunk.project_vertex = chunk.replace("gl_Position = projectionMatrix * mvPosition;", BEND);
}
