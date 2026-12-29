import * as THREE from "three";
import { C, art, clamp, lerp, seeded, smooth } from "./paper";

/** The weather and time of day at each point in the story. */
type Air = {
  p: number;
  top: string;
  mid: string;
  low: string;
  sun: string;
  /** Sun direction: compass bearing in degrees (270 is west) and height. */
  bearing: number;
  height: number;
  /** Where the paper sun (or moon) hangs in the sky: bearing in degrees. */
  disc: number;
  light: number;
  ambient: number;
  ground: string;
  rain: number;
  storm: number;
  night: number;
};

const AIR: Air[] = [
  // A clear morning in the city
  { p: 1.5, disc: 110, top: "#5fb0cf", mid: "#aedbe0", low: "#fdebc8", sun: "#fff0cf", bearing: 52, height: 40, light: 2.4, ambient: 1.65, ground: "#a89a80", rain: 0, storm: 0, night: 0 },
  { p: 1.7, disc: 110, top: "#5fb0cf", mid: "#aedbe0", low: "#fdebc8", sun: "#fff0cf", bearing: 118, height: 40, light: 2.4, ambient: 1.65, ground: "#8a9a80", rain: 0, storm: 0, night: 0 },
  { p: 2, disc: 110, top: "#5fb0cf", mid: "#aedbe0", low: "#fdebc8", sun: "#fff0cf", bearing: 125, height: 40, light: 2.4, ambient: 1.65, ground: "#8a9a80", rain: 0, storm: 0, night: 0 },
  // Side-on at the bridge, with the light behind us
  { p: 3, disc: 110, top: "#74b3c0", mid: "#c3dcd4", low: "#fbdcae", sun: "#ffe9c4", bearing: 112, height: 32, light: 2.4, ambient: 1.6, ground: "#6d9a90", rain: 0, storm: 0.1, night: 0 },
  { p: 4, disc: 292, top: "#7fbcc9", mid: "#c5dfd8", low: "#fde4b8", sun: "#ffedc6", bearing: 185, height: 38, light: 2.3, ambient: 1.6, ground: "#6d9a90", rain: 0, storm: 0, night: 0 },
  // Soft rain in the harbour
  { p: 5, disc: 292, top: "#7e9aa8", mid: "#afc1c4", low: "#e3e2d6", sun: "#e8eef0", bearing: 215, height: 48, light: 1.35, ambient: 2.0, ground: "#74898c", rain: 0.8, storm: 0.15, night: 0 },
  // Big surf under a bright break in the clouds
  { p: 6, disc: 292, top: "#6b8593", mid: "#a3b6bc", low: "#f3dfbd", sun: "#fff0d6", bearing: 200, height: 38, light: 1.9, ambient: 1.75, ground: "#7a8f8c", rain: 0.3, storm: 1, night: 0 },
  // The rain clears
  { p: 6.4, disc: 300, top: "#6fa5bd", mid: "#c9d3c4", low: "#ffdf9c", sun: "#ffe0a4", bearing: 240, height: 30, light: 2.4, ambient: 1.7, ground: "#8f9a78", rain: 0, storm: 0.3, night: 0 },
  // Sunset over the water, then dusk, then stars
  { p: 6.62, disc: 330, top: "#4c5596", mid: "#e5806c", low: "#ffbf66", sun: "#ffae62", bearing: 296, height: 9, light: 2.8, ambient: 1.6, ground: "#7d6078", rain: 0, storm: 0.45, night: 0.05 },
  { p: 6.7, disc: 330, top: "#3f468c", mid: "#d0657a", low: "#ff9d66", sun: "#ff9a62", bearing: 292, height: 5, light: 2.4, ambient: 1.5, ground: "#6b5480", rain: 0, storm: 0.4, night: 0.25 },
  { p: 6.8, disc: 318, top: "#232c68", mid: "#5c4a90", low: "#c0708c", sun: "#c79ac8", bearing: 255, height: 24, light: 1.5, ambient: 1.25, ground: "#4d4573", rain: 0, storm: 0.3, night: 0.7 },
  { p: 6.92, disc: 292, top: "#121944", mid: "#222f6a", low: "#4c4f92", sun: "#cdd6ff", bearing: 215, height: 36, light: 1.1, ambient: 1.1, ground: "#363d6a", rain: 0, storm: 0.2, night: 1 },
  { p: 7, disc: 292, top: "#10163c", mid: "#1d2960", low: "#3d4684", sun: "#c4cfff", bearing: 205, height: 40, light: 1.05, ambient: 1.05, ground: "#323963", rain: 0, storm: 0.15, night: 1 },
  // Morning over the cliffs: blue, bright and blowing
  { p: 7.2, disc: 292, top: "#2c3a78", mid: "#6a6aa8", low: "#f0a58c", sun: "#ffd0a8", bearing: 150, height: 30, light: 1.6, ambient: 1.4, ground: "#5d6a80", rain: 0, storm: 0.6, night: 0.45 },
  { p: 7.45, disc: 215, top: "#4f9cc9", mid: "#a9d4e2", low: "#fbe6c4", sun: "#fff0d2", bearing: 150, height: 36, light: 2.4, ambient: 1.6, ground: "#7d9a80", rain: 0, storm: 1, night: 0 },
  { p: 8, disc: 215, top: "#4596cb", mid: "#a3d2e6", low: "#f5ecd4", sun: "#fff3dc", bearing: 140, height: 40, light: 2.5, ambient: 1.6, ground: "#8a9a80", rain: 0, storm: 1, night: 0 },
  { p: 9, disc: 250, top: "#4596cb", mid: "#a3d2e6", low: "#f5ecd4", sun: "#fff3dc", bearing: 168, height: 44, light: 2.5, ambient: 1.6, ground: "#8a9a80", rain: 0, storm: 0.5, night: 0 },
  { p: 10, disc: 318, top: "#4a93c4", mid: "#abd3e0", low: "#fdebc2", sun: "#ffeccb", bearing: 226, height: 38, light: 2.5, ambient: 1.6, ground: "#8a9a80", rain: 0, storm: 1, night: 0 },
  { p: 11, disc: 300, top: "#5e9cc6", mid: "#b6d6dd", low: "#fbe7c2", sun: "#ffe9c2", bearing: 235, height: 36, light: 2.4, ambient: 1.65, ground: "#8a9a80", rain: 0, storm: 0.1, night: 0 },
  // Green light under the redwoods
  { p: 11.1, disc: 110, top: "#6d9a84", mid: "#a9c89c", low: "#fae7a4", sun: "#ffe19a", bearing: 165, height: 50, light: 2.6, ambient: 2.6, ground: "#9aa36c", rain: 0, storm: 0, night: 0 },
  { p: 11.52, disc: 110, top: "#7fa890", mid: "#c4cf9a", low: "#ffe7a0", sun: "#ffe0a0", bearing: 200, height: 42, light: 2.6, ambient: 2.3, ground: "#a0a066", rain: 0, storm: 0, night: 0 },
  // Out among the vines, then lunch with the sun coming in at the front
  { p: 11.64, disc: 110, top: "#5fa6c8", mid: "#b4d8dc", low: "#fdebc0", sun: "#fff0cc", bearing: 215, height: 40, light: 2.5, ambient: 1.7, ground: "#9aa36c", rain: 0, storm: 0, night: 0 },
  { p: 12, disc: 110, top: "#6bb0cc", mid: "#bfdcdb", low: "#fdebc6", sun: "#fff0d0", bearing: 245, height: 36, light: 2.3, ambient: 1.9, ground: "#b0a080", rain: 0, storm: 0, night: 0 },
  // Over the bridge and into the park
  { p: 12.2, disc: 110, top: "#5e9cc6", mid: "#b6d6dd", low: "#fbe7c2", sun: "#ffedcc", bearing: 250, height: 38, light: 2.4, ambient: 1.65, ground: "#8a9a80", rain: 0, storm: 0, night: 0 },
  { p: 12.62, disc: 110, top: "#5aa3cc", mid: "#b3d9e2", low: "#fbeecb", sun: "#fff2d6", bearing: 115, height: 42, light: 2.4, ambient: 1.75, ground: "#8a9a70", rain: 0, storm: 0, night: 0 },
  { p: 13, disc: 110, top: "#5aa3cc", mid: "#b3d9e2", low: "#fbeecb", sun: "#fff2d6", bearing: 115, height: 42, light: 2.4, ambient: 1.75, ground: "#8a9a70", rain: 0, storm: 0, night: 0 },
  { p: 13.8, disc: 318, top: "#4d93c8", mid: "#a9d0e4", low: "#f5e9d0", sun: "#fff0d2", bearing: 130, height: 38, light: 2.4, ambient: 1.7, ground: "#a89a78", rain: 0, storm: 0, night: 0 },
  { p: 14, disc: 318, top: "#4d93c8", mid: "#a9d0e4", low: "#f7e6c6", sun: "#ffeccb", bearing: 135, height: 34, light: 2.4, ambient: 1.7, ground: "#a89a78", rain: 0, storm: 0, night: 0 },
  // Night downtown, with the hotel lit up
  { p: 14.25, disc: 318, top: "#6a7fb0", mid: "#e8a98c", low: "#ffd08a", sun: "#ffd0a0", bearing: 130, height: 26, light: 2.0, ambient: 1.6, ground: "#8a7a70", rain: 0, storm: 0, night: 0.1 },
  { p: 14.45, disc: 130, top: "#141b4a", mid: "#2c3670", low: "#5a5290", sun: "#ffe6c4", bearing: 172, height: 17, light: 2.3, ambient: 1.9, ground: "#6a5a64", rain: 0, storm: 0, night: 1 },
  { p: 16.05, disc: 130, top: "#141b4a", mid: "#2c3670", low: "#5a5290", sun: "#ffe6c4", bearing: 172, height: 17, light: 2.3, ambient: 1.9, ground: "#6a5a64", rain: 0, storm: 0, night: 1 },
  // A clear morning to look back from
  { p: 16.14, disc: 110, top: "#74b3c0", mid: "#c3dcd4", low: "#fde4b8", sun: "#fff1dc", bearing: 150, height: 40, light: 2.3, ambient: 1.75, ground: "#6d9a90", rain: 0, storm: 0.3, night: 0 },
  { p: 17, disc: 110, top: "#74b3c0", mid: "#c3dcd4", low: "#fde4b8", sun: "#fff1dc", bearing: 140, height: 44, light: 2.2, ambient: 1.75, ground: "#6d9a90", rain: 0, storm: 0.3, night: 0 },
];

export function airAt(p: number) {
  let i = 0;
  while (i < AIR.length - 2 && p > AIR[i + 1].p) i++;
  const a = AIR[i];
  const b = AIR[i + 1];
  const t = smooth(a.p, b.p, p);
  const mix = (x: string, y: string) => new THREE.Color(x).lerp(new THREE.Color(y), t);
  const bearing = (lerp(a.bearing, b.bearing, t) * Math.PI) / 180;
  const height = (lerp(a.height, b.height, t) * Math.PI) / 180;
  return {
    top: mix(a.top, b.top), mid: mix(a.mid, b.mid), low: mix(a.low, b.low), sun: mix(a.sun, b.sun), ground: mix(a.ground, b.ground),
    // North is -z, east is +x
    dir: new THREE.Vector3(Math.sin(bearing) * Math.cos(height), Math.sin(height), -Math.cos(bearing) * Math.cos(height)),
    disc: (lerp(a.disc, b.disc, t) * Math.PI) / 180,
    light: lerp(a.light, b.light, t), ambient: lerp(a.ambient, b.ambient, t),
    rain: lerp(a.rain, b.rain, t), storm: lerp(a.storm, b.storm, t), night: lerp(a.night, b.night, t),
  };
}

/** Sky made of torn paper bands, with the sun or moon as a stack of discs. */
export function makeSky() {
  const u = {
    top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() },
    sun: { value: new THREE.Color() }, night: { value: 0 }, time: { value: 0 }, disc: { value: 0 },
  };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: /* glsl */ `
      varying vec3 d; uniform vec3 top, mid, low, sun; uniform float night, time, disc;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float level(vec3 v, float a){
        float w = .018*sin(a*5.+1.) + .011*sin(a*13.) + .005*sin(a*31.);
        return clamp(floor((v.y + .16 + w) * 11.) / 8., 0., 1.);
      }
      void main(){
        vec3 v = normalize(d);
        float a = atan(v.x, -v.z);
        float b = level(v, a);
        float above = level(normalize(v + vec3(0., .008, 0.)), a);
        vec3 c = b < .5 ? mix(low, mid, b*2.) : mix(mid, top, b*2.-1.);
        c *= above > b + .01 ? .9 : 1.;
        // Sun or moon, low over the water
        vec3 s = normalize(vec3(sin(disc), mix(.13, .33, night), -cos(disc)));
        float r = acos(clamp(dot(v, s), -1., 1.));
        float size = mix(1., .62, night);
        if (r < .21*size && night < .75) c = mix(c, sun, .35*(1.-night));
        if (r < .15*size && night < .75) c = mix(c, sun, .55*(1.-night));
        if (r < .095*size) c = mix(sun, vec3(1.,.96,.82), night);
        // Pin-pricked stars
        vec2 g = vec2(a*22., v.y*24.); vec2 id = floor(g);
        vec2 o = vec2(h21(id), h21(id+7.))*.7+.15;
        float star = step(length((fract(g)-o)*vec2(1.,1.)), .05*h21(id+3.)+.02) * step(.45, h21(id+13.));
        c = mix(c, vec3(1.,.96,.84), star * night * smoothstep(.02,.2,v.y));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = -10;
  dome.frustumCulled = false;

  const clouds = new THREE.Group();
  const rnd = seeded(8);
  const mats: THREE.MeshBasicMaterial[] = [];
  for (let k = 0; k < 3; k++) mats.push(new THREE.MeshBasicMaterial({ map: cloudArt(k), alphaTest: 0.5, alphaToCoverage: true, fog: false, side: THREE.DoubleSide }));
  const items: { m: THREE.Mesh; a: number; h: number; r: number; v: number }[] = [];
  for (let i = 0; i < 15; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 23), mats[i % 3]);
    m.scale.setScalar(0.6 + rnd() * 0.9);
    m.frustumCulled = false;
    clouds.add(m);
    items.push({ m, a: (i / 15) * Math.PI * 2 + rnd() * 0.3, h: 66 + rnd() * 52, r: 190 + rnd() * 60, v: 0.002 + rnd() * 0.003 });
  }
  const tint = new THREE.Color();
  return {
    dome, clouds,
    update(air: ReturnType<typeof airAt>, eye: THREE.Vector3, t: number) {
      u.top.value.copy(air.top); u.mid.value.copy(air.mid); u.low.value.copy(air.low);
      u.sun.value.copy(air.sun); u.night.value = air.night; u.time.value = t; u.disc.value = air.disc;
      dome.position.copy(eye);
      tint.set("#ffffff").lerp(air.mid, 0.28 + air.rain * 0.3 + air.night * 0.5);
      for (const m of mats) m.color.copy(tint);
      for (const o of items) {
        const a = o.a + t * o.v;
        o.m.position.set(eye.x + Math.sin(a) * o.r, o.h, eye.z - Math.cos(a) * o.r);
        o.m.lookAt(eye.x, o.h, eye.z);
      }
    },
  };
}

function cloudArt(seed: number) {
  return art(8, 4, (p) => {
    const r = seeded(60 + seed * 9);
    const row = (y: number, s: number, color: string, shift: number) => {
      const puffs: [number, number, number][] = [];
      const count = 6;
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        puffs.push([-2.7 + u * 5.4 + shift, y + Math.sin(u * Math.PI) * 1.1 * s, (0.42 + Math.sin(u * Math.PI) * 0.62 + r() * 0.2) * s]);
      }
      p.puffs(color, puffs, y - 0.12 * s, 0.12);
    };
    row(1.35, 1, "#ffffff", 0.15);
    row(0.95, 0.72, "#f3f6f4", -0.4);
    row(0.7, 0.48, "#e6eeec", 0.7);
  }, { res: 56, rim: 0.05 });
}

/** Thin strips of paper rain around the camera. */
export function makeRain() {
  const COUNT = 420;
  const g = new THREE.InstancedBufferGeometry();
  const plane = new THREE.PlaneGeometry(0.028, 0.75);
  g.index = plane.index;
  g.setAttribute("position", plane.attributes.position);
  const rnd = seeded(2);
  g.setAttribute("seed", new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: COUNT * 3 }, () => rnd())), 3));
  g.instanceCount = COUNT;
  const u = { time: { value: 0 }, eye: { value: new THREE.Vector3() }, amount: { value: 0 } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 seed; uniform float time; uniform vec3 eye; uniform float amount; varying float a;
      void main(){
        vec3 box = vec3(34., 22., 34.);
        vec3 p = seed * box;
        p.y -= time * (9. + seed.x * 4.);
        p.x += time * 1.6;
        p = mod(p - eye, box) - box * .5 + eye;
        vec4 mv = viewMatrix * vec4(p, 1.);
        vec3 up = normalize((viewMatrix * vec4(-.16, 1., 0., 0.)).xyz);
        vec3 side = normalize(cross(up, vec3(0., 0., 1.)));
        mv.xyz += side * position.x + up * position.y;
        a = step(seed.z, amount) * smoothstep(1.5, 5., -mv.z) * .7;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: "varying float a;void main(){if(a<.01)discard;gl_FragColor=vec4(.95,.98,1.,a);}",
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 20;
  return {
    mesh,
    update(amount: number, eye: THREE.Vector3, t: number) {
      mesh.visible = amount > 0.02;
      u.amount.value = amount; u.eye.value.copy(eye); u.time.value = t;
    },
  };
}

/** Paper fog that slides in from both sides and hides a change of set. */
export function makeCurtain(camera: THREE.PerspectiveCamera) {
  const g = new THREE.Group();
  camera.add(g);
  const mats = [0, 1, 2].map((k) => new THREE.MeshBasicMaterial({ map: cloudArt(k), alphaTest: 0.5, transparent: true, fog: false, depthTest: false, depthWrite: false }));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ color: C.fog, transparent: true, fog: false, depthTest: false, depthWrite: false }));
  back.renderOrder = 900;
  g.add(back);
  const rnd = seeded(15);
  const items = Array.from({ length: 22 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), mats[i % 3]);
    m.renderOrder = 901 + i;
    g.add(m);
    const side = i % 2 ? 1 : -1;
    return { m, side, y: 1.05 - (Math.floor(i / 2) / 10) * 2.3, x: side * (0.35 + rnd() * 0.3), late: rnd() * 0.25 };
  });
  return {
    /** 0 is clear, 1 is completely covered. */
    update(cover: number, tint: THREE.Color) {
      g.visible = cover > 0.001;
      if (!g.visible) return;
      const hh = Math.tan((camera.fov * Math.PI) / 360) * 2;
      const hw = hh * camera.aspect;
      g.position.z = -2;
      const s = Math.max(hw, hh * 0.8);
      for (const o of items) {
        const k = smooth(o.late, 0.75 + o.late, cover);
        o.m.scale.setScalar(s * 1.05);
        o.m.position.set(lerp(o.side * hw * 2.6 + o.side * s * 0.3, o.x * hw, k), o.y * hh, 0);
      }
      for (const m of mats) m.color.copy(tint);
      (back.material as THREE.MeshBasicMaterial).color.copy(tint);
      (back.material as THREE.MeshBasicMaterial).opacity = clamp((cover - 0.8) / 0.15);
    },
  };
}
