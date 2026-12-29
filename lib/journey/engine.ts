import * as THREE from "three";
import { airAt, makeCurtain, makeRain, makeSky } from "./atmosphere";
import { fogAt, setAt } from "./away";
import { makeBook } from "./book";
import { HOME_AT, LOMBARD, crooked, landHeight, makeLand, makeRoad, makeRoute, makeSea, makeWayHome, roadAt, roadHeading, roadY, unfold } from "./coast";
import { installCurve, lean } from "./curve";
import { homeHeading, homeX, makeInland } from "./inland";
import { makePalace } from "./palace";
import { clamp, lerp, smooth } from "./paper";
import { makePark, RIDE } from "./park";
import { lamps, makeScenery } from "./scenery";
import { FINALE_STOP, LAST_BOOK_STOP, MAP_STOP, MARINA_STOP, PASSING, PASSING_LATER, STOPS, stopAt } from "./stops";
import { makeCar } from "./vehicles";

/** Seconds each leg takes, indexed by the stop it arrives at. */
const LEG = [0, 3, 19, 13, 8.5, 7, 8, 13, 8, 8, 6, 8, 14, 11, 12, 9, 5, 11, 6];
/** How far north the dotted line runs past our last stop. */
const NEXT_N = 585;
type Pose = { eye: THREE.Vector3; look: THREE.Vector3; fov: number };
const pose = (): Pose => ({ eye: new THREE.Vector3(), look: new THREE.Vector3(), fov: 34 });

/** The framing at each coast stop: what we look at, and from where. `wide` must fit across, even on a phone. `tall` is where a phone looks instead. */
const HEROES: Record<string, { at: [x: number, y: number, n: number]; bearing: number; tilt: number; dist: number; wide?: number; tall?: [x: number, y: number, n: number] }> = {
  // Down at the water, with the bridge we cross tomorrow in the distance
  marina: { at: [3.4, 3.2, -98], bearing: 190, tilt: 19, dist: 23 },
  // Square on from the bay, so the bridge reads like a page of the book
  "golden-gate": { at: [0, 6.8, -12], bearing: 92, tilt: 5, dist: 41, wide: 28 },
  // High enough to look over the yard, so most of the picture is water
  "tomales-bay": { at: [-4, 0.6, 97.8], bearing: 103, tilt: 24, dist: 26 },
  "bodega-bay": { at: [-2, 1.8, 169], bearing: 138, tilt: 17, dist: 24 },
  jenner: { at: [-13, 5, 255], bearing: 204, tilt: 10, dist: 27 },
  // The cabin in its pines, with the path up to the door
  "heritage-house": { at: [-7.5, 10.6, 409.5], bearing: 150, tilt: 15, dist: 27 },
  // Over the fence and across the cove, square on to the hole
  rocks: { at: [-24.5, 2.5, 384], bearing: 44, tilt: 25, dist: 27, tall: [-25.6, 3.4, 385.4] },
  "art-center": { at: [-9.6, 10.2, 477.5], bearing: 152, tilt: 12, dist: 20 },
  // From over the water, looking back up at the bluff
  headlands: { at: [-39, 5, 472], bearing: 214, tilt: 17, dist: 24 },
  "big-river": { at: [25, 1.8, 453.2], bearing: 97, tilt: 14, dist: 25, tall: [27, 1.8, 456.4] },
  // --- These four are measured on their own sets, not on the coast
  // Across the street from Little Saint, looking in
  "little-saint": { at: [10, 2.5, 185.8], bearing: 270, tilt: 11, dist: 17.5, wide: 7.4, tall: [10, 2.2, 187.6] },
  "blue-heron-lake": { at: [-4, 2.5, 6], bearing: 90, tilt: 13, dist: 22, wide: 9 },
  "ocean-beach": { at: [-0.9, 1.9, 113], bearing: 148, tilt: 10, dist: 15.5, tall: [-0.6, 2.2, 113.5] },
  "palace-hotel": { at: [-8.6, 2.5, 0], bearing: 180, tilt: 13, dist: 12.6, wide: 7.6 },
  "pied-piper": { at: [8.6, 2.7, 0], bearing: 180, tilt: 12, dist: 15, wide: 7.6 },
};

export type Frame = {
  p: number;
  moving: boolean;
  target: number;
  map: number;
  /** A place going by outside the window, or "". */
  passing: string;
  /** True while `pins` are on screen: in the map, and at the zoom out. */
  pinned: boolean;
  /** Screen position of each stop on the map, in CSS pixels. */
  pins: { x: number; y: number }[];
};

export type Engine = {
  goTo: (i: number) => void;
  next: () => void;
  back: () => void;
  setMap: (open: boolean) => void;
  look: (dx: number, dy: number) => void;
  dispose: () => void;
  /** Draw one exact moment. Used by tests and stills. */
  renderAt: (p: number, t: number, map?: number) => void;
  start: () => void;
};

export function createEngine(
  canvas: HTMLCanvasElement,
  fonts: { display: string; cover: string },
  onFrame: (f: Frame) => void,
  calm: boolean,
): Engine {
  installCurve();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 700);
  scene.add(camera);

  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.03;
  sun.shadow.bias = -0.0008;
  scene.add(hemi, sun, sun.target);

  // --- The card
  const book = makeBook(fonts.cover, fonts.display);
  scene.add(book.group);

  // --- The coast
  const coast = new THREE.Group();
  const land = makeLand();
  const sea = makeSea(land.depth);
  const scenery = makeScenery(fonts.display);
  const car = makeCar("suv");
  const taxi = makeCar("robotaxi");
  const senses = makeSenses();
  const sky = makeSky();
  const rain = makeRain();
  const route = makeRoute(STOPS[LAST_BOOK_STOP].n, STOPS[MAP_STOP].n);
  const onward = makeRoute(STOPS[MAP_STOP].n + 6, NEXT_N, true);
  const home = makeWayHome();
  coast.add(route.mesh, home.mesh, onward.mesh, land.group, sea.mesh, makeRoad(-213, 508), scenery.group, taxi.group, senses.group, rain.mesh);
  scene.add(coast, car.group, sky.dome, sky.clouds);

  // --- The sets for the way home, each one off stage until it is needed
  const inland = makeInland(fonts.display);
  const park = makePark(fonts.display);
  const palace = makePalace(fonts.display);
  scene.add(inland.group, park.group, palace.group);
  const curtain = makeCurtain(camera);
  const fog = new THREE.Fog("#ffffff", 60, 260);
  const tableColor = new THREE.Color("#17473d");
  const nightTable = new THREE.Color("#0f2f33");
  const background = new THREE.Color();

  let sharp = 1;
  let width = 1;
  let height = 1;
  const resize = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.max(0.75, Math.min(window.devicePixelRatio || 1, 2) * sharp));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
  };

  // Looking around: a drag swings the camera, and it eases back when we move on
  const yaw = { v: 0, to: 0 };
  const pitch = { v: 0, to: 0 };

  const orbit = (out: Pose, look: THREE.Vector3, bearing: number, tilt: number, dist: number, fov: number) => {
    const b = ((bearing * Math.PI) / 180) + yaw.v;
    const e = clamp((tilt * Math.PI) / 180 + pitch.v, 0.04, 1.45);
    out.look.copy(look);
    out.eye.set(look.x + Math.sin(b) * Math.cos(e) * dist, look.y + Math.sin(e) * dist, look.z - Math.cos(b) * Math.cos(e) * dist);
    out.fov = fov;
    return out;
  };
  const mixPose = (a: Pose, b: Pose, t: number, out: Pose) => {
    out.eye.lerpVectors(a.eye, b.eye, t);
    out.look.lerpVectors(a.look, b.look, t);
    out.fov = lerp(a.fov, b.fov, t);
    return out;
  };

  const v = new THREE.Vector3();
  const tall = () => clamp(1 - camera.aspect, 0, 0.6);
  /** Far enough back that something `w` wide fits on screen. */
  const fit = (w: number, fov: number, min: number) =>
    Math.max(min, w / 2 / (Math.tan((fov * Math.PI) / 360) * camera.aspect) + 1.5);

  const cardPose = (stop: number, out: Pose) => {
    const t = tall();
    if (stop === 0) return orbit(out, v.set(2.5, 0, 0.1), 180, 62, fit(6, 32, 15.5), 32);
    // On wide screens the card sits a little right of centre, clear of the caption
    return orbit(out, v.set(t ? 0 : -0.85, 1.45 - t * 0.5, t * 0.8), 180, 23 + t * 22, fit(t ? 10.6 - t : 11, 32, 15.8), 32);
  };
  const heroPose = (i: number, out: Pose) => {
    const s = STOPS[i];
    const h = HEROES[s.id];
    const t = tall();
    if (h.tall && t) v.set(h.tall[0], h.tall[1], -h.tall[2]);
    else v.set(h.at[0] + t * 1.5, h.at[1], -h.at[2]);
    return orbit(out, v, h.bearing, h.tilt + t * 8, h.wide ? fit(h.wide, 36 + t * 24, h.dist) : h.dist * (1 + t * 0.35), 36 + t * 24);
  };
  /** Behind and above the car; `lift` swells into an aerial view mid-leg, off to the seaward side. */
  const chasePose = (n: number, lift: number, out: Pose, side = 1) => {
    roadAt(n - 8 - lift * 13, out.eye);
    out.eye.y = lerp(roadY(n), out.eye.y, 0.5) + 3.7 + lift * 12;
    out.eye.x -= lift * 9 * side;
    roadAt(n + 7 + lift * 9, out.look);
    out.look.y += 1.1;
    out.fov = 46 + tall() * 20;
    // Turn to the water for the sunset
    const west = smooth(362, 372, n) * (1 - smooth(384, 398, n));
    out.eye.x += west * 7;
    out.eye.y += west * 1.5;
    out.look.x -= west * 12;
    return out;
  };

  /** Above the rooftops, following the robotaxi over the hill. It levels off as the bay comes up. */
  const taxiPose = (n: number, out: Pose) => {
    const t = tall();
    const over = smooth(-172, -136, n);
    // Come right over the top for Lombard Street, so every bend shows
    const bends = smooth(-154, -143, n) * (1 - smooth(-127, -116, n));
    roadAt(n + 5 + over * 5 - bends * 6, v);
    // Ride a smoothed line over the hill, so the camera glides instead of copying every slope
    v.y = lerp((roadY(n - 10) + roadY(n) + roadY(n + 10)) / 3, roadY(n + 2), bends) + 1;
    return orbit(out, v, lerp(-208, -184, smooth(-203, -150, n)), lerp(42, 27, over) + bends * 25, lerp(25, 29, over) + t * 5 - bends * 5, 40 + t * 16);
  };
  /** High over the Marina, looking north: the green runs out, and there is the bridge. */
  const cityPose = (n: number, out: Pose) => {
    const t = tall();
    out.eye.set(7, 34 + t * 14, -(n - 40 - t * 14));
    out.look.set(-1, 0, -(n + 26));
    out.fov = 46 + t * 22;
    return out;
  };
  /** From over the city to the whole trip, in one pull. `u` runs 0 to 1. */
  const risePose = (u: number, out: Pose) => {
    const t = tall();
    const lens = 36 + t * 24;
    const [mapN, mapX, mapDist] = mapFrame(lens);
    // bearing, tilt, distance, and what we look at: the city and the bridge, the bay, the map
    const keys = [
      [184, 22, 62 + t * 20, -2, 3, -92],
      [180, 46, 190 + t * 60, -14, 0, -20],
      [180, 76, mapDist, mapX, 0, mapN],
    ];
    const a = smooth(0, 0.5, u);
    const b = smooth(0.4, 1, u);
    const [bearing, tilt, , x, y, n] = keys[0].map((v0, k) => lerp(lerp(v0, keys[1][k], a), keys[2][k], b));
    // Distance grows by ratio, so the zoom feels even
    const dist = Math.exp(lerp(lerp(Math.log(keys[0][2]), Math.log(keys[1][2]), a), Math.log(keys[2][2]), b));
    return orbit(out, v.set(x, y, -n), bearing, tilt, dist, lens);
  };

  const A = pose();
  const B = pose();
  const K = pose();
  const P = pose();
  // One more pin than there are stops: the road that carries on north
  const labelAt = [...STOPS.map((s) => (s.spot ? new THREE.Vector3(s.spot[0], 6, -s.spot[1]) : roadAt(s.n))), roadAt(NEXT_N)];
  let passing = "";
  let pinned = false;
  const pins = labelAt.map(() => ({ x: 0, y: 0 }));

  const carAt = (i: number) => STOPS[i].car ?? STOPS[i].n;
  const CABIN = stopAt("heritage-house");
  const ROCKS = stopAt("rocks");

  const RIVER = stopAt("big-river");
  const LUNCH = stopAt("little-saint");
  const LAKE = stopAt("blue-heron-lake");
  const BEACH = stopAt("ocean-beach");
  const HOTEL = stopAt("palace-hotel");
  const DINNER = stopAt("pied-piper");

  /** The drive home, the park and the hotel. Each works in its own set, with its own `s` along the way. */
  function away(set: "inland" | "park" | "palace", p: number, i: number, u: number, t: number) {
    const wide = tall();
    if (set === "inland") {
      const leaving = p > LUNCH;
      const s = leaving ? 174 + Math.pow(u / 0.14, 2) * 16 : lerp(-8, 174, p === LUNCH ? 1 : easeDrive((u - 0.09) / 0.87));
      car.group.position.set(homeX(s) + 0.1, 0.12, -s);
      car.group.rotation.set(0, homeHeading(s), 0);
      car.update(t, s, !leaving && u > 0 ? 1.5 : 0.8);
      inland.update(t, leaving || p === LUNCH ? 1 : smooth(0.85, 0.98, u));
      heroPose(LUNCH, B);
      if (leaving || p === LUNCH) return void mixPose(B, B, 1, P);
      // Low under the redwoods, then up for a look across the vines
      const lift = smooth(92, 112, s) * (1 - smooth(140, 164, s));
      const back = 7.5 + lift * 5;
      K.eye.set(homeX(s - back) - lift * 7, 3.1 + lift * 6.5, -(s - back));
      K.look.set(homeX(s + 8) + lift * 2, 2 - lift * 0.8, -(s + 8 + lift * 4));
      K.fov = 46 + wide * 20;
      mixPose(K, B, smooth(0.8, 1, u), P);
    } else if (set === "park") {
      const riding = p < BEACH - 0.12;
      const s = p <= LAKE ? lerp(RIDE.lake - 22, RIDE.lake, smooth(0.5, 1, u || 1)) : p < BEACH ? lerp(RIDE.lake, RIDE.end, easeDrive(u / 0.9)) : RIDE.end;
      const train = p > BEACH ? smooth(0.02, 0.12, u) : 0;
      park.update(t, s, riding, p > BEACH ? 101 - 34 * Math.pow(clamp((u - 0.12) / 0.4), 1.6) : null, p > BEACH ? 1 - smooth(0.02, 0.1, u) : smooth(0.86, 0.95, p === BEACH ? 1 : u), train);
      heroPose(LAKE, A);
      heroPose(BEACH, B);
      if (p <= LAKE) {
        mixPose(A, A, 1, P);
        P.eye.x += (1 - smooth(0.5, 1, u || 1)) * 9;
        P.eye.y += (1 - smooth(0.5, 1, u || 1)) * 5;
      } else if (p <= BEACH) {
        // Alongside the bikes, with the park sliding by like the layers of a pop-up
        const h = HEROES["blue-heron-lake"];
        const close = smooth(0, 0.16, u) * (1 - smooth(0.6, 0.76, u));
        v.set(h.at[0] + wide * 1.5 + close * 1.6, h.at[1] + smooth(0.62, 0.76, u) * 1.2, -(s + 1.2 - wide * 2.2));
        orbit(K, v, lerp(90, 106, smooth(0.1, 0.5, u)), h.tilt + wide * 8 - close * 3, A.eye.distanceTo(A.look) * (1 - close * 0.24 * (1 - wide * 1.6)), A.fov);
        mixPose(K, B, p === BEACH ? 1 : smooth(0.8, 1, u), P);
      } else {
        orbit(K, v.set(3, 2.3, -99), 98, 9, 17 + wide * 12, 38 + wide * 24);
        mixPose(B, K, smooth(0, 0.17, u), P);
      }
    } else {
      const arriving = p < HOTEL;
      palace.update(t, arriving ? smooth(0.52, 0.76, u) : 1);
      heroPose(HOTEL, A);
      heroPose(DINNER, B);
      if (arriving) {
        // The whole hotel, shut, then its front falls open and we go in
        orbit(K, v.set(0, 6.6, 0), 184, 7, fit(27, 38 + wide * 18, 37), 38 + wide * 18);
        mixPose(K, A, smooth(0.68, 1, u), P);
      } else if (p < DINNER) {
        mixPose(A, B, smooth(0, 1, u), P);
        P.eye.z += Math.sin(u * Math.PI) * 2.5;
      } else {
        mixPose(B, B, 1, P);
        P.eye.z += (p - DINNER) * 60;
        P.eye.y += (p - DINNER) * 16;
      }
    }
  }

  /** Everything on screen is worked out from where we are in the story, `p`. */
  function draw(p: number, t: number, map: number) {
    const i = Math.min(STOPS.length - 2, Math.floor(p));
    const u = clamp(p - i);
    const mapOn = map > 0.5;
    const set = mapOn ? "coast" : setAt(p);
    // Paper fog covers every change of set, and the map opening and closing
    let cover = fogAt(p);
    cover = Math.max(cover, map > 0 && map < 1 ? 1 - smooth(0.08, 0.5, Math.abs(map - 0.5)) : 0);

    const air = airAt(p);
    passing = "";
    book.group.visible = set === "book";
    coast.visible = set === "coast";
    inland.group.visible = set === "inland";
    park.group.visible = set === "park";
    palace.group.visible = set === "palace";
    car.group.visible = set === "inland" || (set === "coast" && !mapOn);
    sky.dome.visible = sky.clouds.visible = set !== "book" && !mapOn;

    if (set === "book") {
      // --- On the table
      const ending = p > LAST_BOOK_STOP + 1;
      const night = ending ? 1 : 0;
      const back = LAST_BOOK_STOP + (p >= FINALE_STOP ? 1 : smooth(0.52, 0.94, u));
      book.update(ending ? back : p < LAST_BOOK_STOP ? i + easeTurn(u) : LAST_BOOK_STOP, t);
      if (ending) {
        cardPose(FINALE_STOP, A);
        orbit(B, v.set(0, 2, 0), 200, 50, 24, 32);
        mixPose(B, A, p >= FINALE_STOP ? 1 : smooth(0.45, 1, u), P);
      } else if (p >= LAST_BOOK_STOP) {
        // Down off the table and into the paper street
        cardPose(LAST_BOOK_STOP, A);
        B.eye.set(0.35, 1.15, 3.1);
        B.look.set(0.1, 1.35, -0.4);
        B.fov = 52;
        mixPose(A, B, smooth(0, 0.155, u), P);
      } else {
        cardPose(i, A);
        cardPose(i + 1, B);
        mixPose(A, B, smooth(0, 1, u), P);
        P.eye.y += Math.sin(u * Math.PI) * 1.2;
        P.eye.z += Math.sin(u * Math.PI) * 1.4;
      }
      scene.fog = null;
      background.copy(tableColor).lerp(nightTable, night);
      (book.table.top.material as THREE.MeshLambertMaterial).color.set(night ? "#1b4c50" : "#1d594b");
      hemi.color.set(night ? "#c8cdf5" : "#fff6ea");
      hemi.groundColor.set(night ? "#4a4668" : "#5b8580");
      hemi.intensity = night ? 1.5 : 1.75;
      sun.color.set(night ? "#ffe2b4" : "#fff1dc");
      sun.intensity = night ? 1.9 : 2.3;
      aimSun(v.set(-0.42, 0.78, 0.5), new THREE.Vector3(0, 0, 0), 11);
      lamps.window.emissiveIntensity = 0;
    } else if (set !== "coast") {
      away(set, p, i, u, t);
      passing = PASSING_LATER.find((s) => p > s.from && p < s.to)?.name ?? "";
      renderer.shadowMap.autoUpdate = true;
      weather(air, t);
    } else {
      // --- On the coast
      const toMarina = p <= MARINA_STOP;
      const toBridge = !toMarina && p < MARINA_STOP + 1;
      const parked = STOPS[MARINA_STOP].n - 5.5;
      let n: number;
      if (toMarina) n = lerp(STOPS[LAST_BOOK_STOP].n, STOPS[MARINA_STOP].n, p === MARINA_STOP ? 1 : cityDrive((u - 0.12) / 0.88));
      else if (toBridge) n = lerp(parked, STOPS[i + 1].n, easeDrive((u - 0.12) / 0.88));
      else n = lerp(carAt(i), carAt(i + 1), easeDrive(u));
      // On the way home the bridge goes by once more, heading south
      const south = !mapOn && p > LUNCH && p < LAKE;
      if (south) n = lerp(34, -58, clamp((u - 0.1) / 0.54));

      passing = (p > RIVER ? PASSING_LATER.find((s) => p > s.from && p < s.to) : PASSING.find((s) => n > s.from && n < s.to))?.name ?? "";
      // Around the city things stand up well ahead, so the bay and the bridge are there when we top the hill
      const reach = p < MARINA_STOP + 1 ? 54 + 90 * smooth(-168, -118, n) - 24 * smooth(-50, -20, n) : 62 - 26 * smooth(0, 0.2, u) * (1 - smooth(0.72, 1, u));
      unfold.value = mapOn || p > ROCKS + 1 ? 1000 : n + reach;
      const drive = (c: typeof car, at: number, side = 0) => {
        roadAt(at, c.group.position);
        c.group.position.x += side;
        c.group.position.y += 0.06;
        c.group.rotation.set(Math.atan2(roadY(at + 0.8) - roadY(at - 0.8), 1.6), roadHeading(at), 0, "YXZ");
      };
      // The SUV waits at the kerb by the Marina until we are dropped off
      const suvN = toMarina ? parked : n;
      drive(car, suvN, 2.35 * (1 - smooth(parked, parked + 7, suvN)));
      if (south) car.group.rotation.set(-car.group.rotation.x, car.group.rotation.y + Math.PI, 0, "YXZ");
      car.update(t, south ? -suvN : suvN, u > 0.02 && u < 0.98 ? 1.5 : 0.8);
      // The robotaxi drops us off, then turns round and goes back over the hill by itself
      const back = toBridge ? smooth(0.02, 0.44, u) * 74 : 0;
      const taxiN = toMarina ? n : STOPS[MARINA_STOP].n + (back < 8 ? 2.4 * Math.sin((back / 8) * Math.PI) : 8 - back);
      taxi.group.visible = !mapOn && (toMarina || (toBridge && u < 0.6));
      if (taxi.group.visible) {
        // A U-turn, then up the other side of the street
        const turn = clamp(back / 8);
        const inBends = taxiN > LOMBARD.from && taxiN < LOMBARD.to;
        drive(taxi, taxiN, inBends ? crooked(taxiN) : -1.25 * smooth(0, 1, turn));
        if (inBends) {
          const swing = -Math.atan((crooked(taxiN + 0.1) - crooked(taxiN - 0.1)) / 0.2);
          taxi.group.rotation.y += swing;
          taxi.group.rotation.x *= Math.cos(swing);
          taxi.group.position.y += 0.14;
        }
        taxi.group.rotation.y += Math.PI * smooth(0, 1, turn);
        if (turn === 1) taxi.group.rotation.x *= -1;
        taxi.update(t, toMarina ? n : back);
      }
      senses.update(t, taxiN, !mapOn && toMarina ? smooth(0.12, 0.24, u || 1) * (1 - smooth(0.86, 0.96, u || 1)) : 0);

      if (p <= LAST_BOOK_STOP + 0.16 || mapOn) {
        chasePose(n, 0, P);
      } else if (toMarina) {
        // One steady aerial: up the street, over the top and down to the bay
        const k = p === MARINA_STOP ? 1 : u;
        taxiPose(n, K);
        heroPose(MARINA_STOP, B);
        mixPose(K, B, smooth(0.76, 1, k), P);
      } else if (toBridge) {
        // One car goes home, the other pulls out; then we climb and head for the water's edge
        heroPose(MARINA_STOP, A);
        cityPose(n, K);
        mixPose(A, K, smooth(0.12, 0.42, u), K);
        heroPose(MARINA_STOP + 1, B);
        // Swing out over the water to see the bridge side-on
        mixPose(K, B, smooth(0.74, 1, u), P);
      } else if (p >= MAP_STOP) {
        risePose(1, P);
      } else if (p >= MAP_STOP - 1) {
        risePose(clamp((u - 0.1) / 0.9), P);
      } else if (south) {
        // High behind the car, with both towers and then the city ahead
        roadAt(n + 15, P.eye);
        P.eye.x += 5;
        P.eye.y = roadY(n) + 9.5;
        roadAt(n - 16, P.look);
        P.look.y = roadY(n) + 1.5;
        P.fov = 48 + tall() * 22;
      } else if (i === RIVER) {
        heroPose(RIVER, P);
        P.eye.y += u * 22;
      } else if (carAt(i) === carAt(i + 1)) {
        if (i + 1 === RIVER) {
          // Off the headland, over the highway bridge and round to the beach behind it
          const [a, b] = [HEROES.headlands, HEROES["big-river"]];
          const k = smooth(0, 1, u);
          const high = Math.sin(k * Math.PI);
          const wide = tall();
          heroPose(i, A);
          heroPose(i + 1, B);
          v.lerpVectors(A.look, B.look, k);
          orbit(P, v, lerp(a.bearing, b.bearing, k) + high * 34, lerp(a.tilt, b.tilt, k) + wide * 8 + high * 20, lerp(a.dist, b.dist, k) * (1 + wide * 0.35) + high * 20, A.fov);
        } else {
        // On foot: the camera strolls from one view to the next, over the top of the bluff
        heroPose(i, A);
        heroPose(i + 1, B);
        mixPose(A, B, smooth(0, 1, u), P);
        P.eye.y += Math.sin(smooth(0, 1, u) * Math.PI) * 7;
        }
      } else {
        const long = STOPS[i + 1].id === "heritage-house";
        const lift = long
          ? smooth(0.14, 0.32, u) * (1 - smooth(0.42, 0.62, u))
          : smooth(0.18, 0.45, u) * (1 - smooth(0.55, 0.82, u));
        chasePose(n, lift, K);
        heroPose(i, A);
        heroPose(i + 1, B);
        mixPose(A, K, smooth(0, long ? 0.12 : 0.24, u), P);
        if (u > 0.5) mixPose(P, B, smooth(long ? 0.84 : 0.76, 1, u), P);
      }
      // Never let the camera sink into a hill
      const floor = landHeight(P.eye.x, -P.eye.z);
      P.eye.y = Math.max(P.eye.y, floor + 1.7, 1.4);

      if (mapOn) mapPose(P);

      weather(air, t);
      rain.update(mapOn ? 0 : air.rain, P.eye, t);
      if (mapOn) scene.fog = null;
      // The surf belongs to Jenner; it builds and fades around it
      const near = p > RIVER ? 0 : 1 - clamp(Math.abs(n - 254) / 46);
      sea.uniforms.uStorm.value = mapOn ? 0.12 : Math.max(air.storm * (p > CABIN ? 0.45 : 0.35), near * near);
      // The tide is in at first light, and drops as we reach the fence
      const walk = p - CABIN;
      sea.mesh.position.y = 0.02 + (mapOn ? 0 : 2.5 * smooth(0.05, 0.3, walk) * (1 - smooth(0.62, 0.97, walk)));
      sea.uniforms.uTime.value = t;
      const high = mapOn || P.eye.y > 420;
      // Shadows barely show from up there, and redrawing them costs as much as the picture
      renderer.shadowMap.autoUpdate = !high;
      scenery.update(t, mapOn || p > RIVER + 0.5 ? 9999 : n, p, high);
      // The way up draws itself first, then the way home
      const q = p - MAP_STOP + 1;
      if (mapOn) {
        const [north, back] = tripAt(p, n);
        route.update(north, 1);
        home.update(back, 1);
        onward.update(NEXT_N, p >= MAP_STOP ? 1 : 0);
      } else {
        const show = q > 0 ? smooth(0.5, 0.56, q) : 0;
        route.update(lerp(STOPS[LAST_BOOK_STOP].n, n, smooth(0.52, 0.78, q)), show);
        home.update(smooth(0.76, 0.96, q), show);
        onward.update(NEXT_N, q > 0 ? smooth(0.94, 0.99, q) : 0);
      }

      if (mapOn) {
        hemi.color.set("#fff6ea"); hemi.groundColor.set("#6d9a90"); hemi.intensity = 1.8;
        sun.color.set("#fff1dc"); sun.intensity = 2.2;
        aimSun(v.set(0.4, 0.6, -0.5), new THREE.Vector3(0, 0, -130), 400);
      }
      lamps.window.emissiveIntensity = mapOn ? 0 : air.night * 1.1;
      lamps.bulb.emissiveIntensity = 0.2 + (mapOn ? 0 : air.night);
    }

    camera.near = mapOn ? 200 : Math.max(0.1, (P.eye.y - 40) * 0.1);
    camera.far = mapOn || P.eye.y > 100 ? 9000 : 700;
    camera.fov = P.fov;
    camera.position.copy(P.eye);
    camera.lookAt(P.look);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    scene.background = background;
    const tint = new THREE.Color("#f3f6f3");
    if (p > FINALE_STOP - 1 && !mapOn) tint.lerp(new THREE.Color("#7f89bd"), air.night * 0.8);
    curtain.update(cover, tint);
    renderer.render(scene, camera);

    pinned = mapOn || (p > MAP_STOP - 0.05 && p < MAP_STOP + 0.2);
    if (pinned) {
      labelAt.forEach((at, k) => {
        v.copy(at);
        v.x += lean(-at.z, camera.position.y);
        v.project(camera);
        pins[k].x = ((v.x + 1) / 2) * width;
        pins[k].y = ((1 - v.y) / 2) * height;
      });
    }
  }

  /** Sky, haze and light for the time of day, once the camera is placed. */
  function weather(air: ReturnType<typeof airAt>, t: number) {
    const lofty = Math.max(0, P.eye.y - 40);
    fog.near = 60 + lofty * 3;
    fog.far = 260 + lofty * 6;
    sky.update(air, P.eye, t);
    if (P.eye.y > 130) sky.clouds.visible = false;
    fog.color.copy(air.low).lerp(air.mid, 0.35);
    scene.fog = fog;
    background.copy(fog.color);
    hemi.color.copy(air.mid).lerp(new THREE.Color("#ffffff"), 0.55);
    hemi.groundColor.copy(air.ground);
    hemi.intensity = air.ambient;
    sun.color.copy(air.sun);
    sun.intensity = air.light;
    const focus = new THREE.Vector3().lerpVectors(P.eye, P.look, 1.15);
    focus.y = 3;
    aimSun(air.dir, focus, Math.min(400, 30 + Math.max(0, P.eye.y - 14) * 1.1));
  }
  /** For the map: how far north we have got, and how much of the way home is behind us. */
  function tripAt(p: number, n: number): [north: number, back: number] {
    if (p <= RIVER) return [n, 0];
    const back = p < LUNCH ? (p - RIVER) * HOME_AT.healdsburg : p < LAKE ? lerp(HOME_AT.healdsburg, 0.86, p - LUNCH) : p < BEACH ? lerp(0.86, 1, p - LAKE) : 1;
    return [STOPS[MAP_STOP].n, back];
  }

  /** Where the map view centres, north and east, and how far back it has to be. */
  function mapFrame(lens: number): [n: number, x: number, dist: number] {
    const half = Math.tan((lens * Math.PI) / 360);
    const phone = camera.aspect < 1;
    // Leave room under the coast for the buttons
    return [phone ? 138 : 116, phone ? -156 : -240, Math.max((phone ? 545 : 565) / half, 285 / (half * camera.aspect))];
  }
  /** The whole coast at once, north at the top. */
  function mapPose(out: Pose) {
    out.fov = 20;
    const [n, x, d] = mapFrame(20);
    out.look.set(x, 0, -n);
    out.eye.set(x, d * Math.sin(1.33), -n + d * Math.cos(1.33));
  }

  function aimSun(dir: THREE.Vector3, at: THREE.Vector3, r: number) {
    // Snap to whole shadow texels so edges do not crawl as we drive
    const snap = (r * 2) / 2048 * 4;
    at.set(Math.round(at.x / snap) * snap, at.y, Math.round(at.z / snap) * snap);
    sun.target.position.copy(at);
    sun.position.copy(at).addScaledVector(dir, r * 2.4);
    const c = sun.shadow.camera;
    if (c.right !== r) {
      c.left = -r; c.right = r; c.top = r; c.bottom = -r;
      c.near = 0.5; c.far = r * 5;
      c.updateProjectionMatrix();
    }
  }

  // ------------------------------------------------------------------ running
  let p = 0;
  let from = 0;
  let to = 0;
  let clock = 1;
  let hurry = 1;
  let map = 0;
  let mapTo = 0;
  /** A jump: fog closes, we land somewhere else, fog opens. */
  let jump: { to: number; k: number } | null = null;
  let raf = 0;
  let last = 0;
  let time = 0;

  // If frames run long, draw fewer pixels rather than stutter
  let slow = 0;
  const pace = (dt: number) => {
    slow = lerp(slow, dt > 1 / 32 ? 1 : 0, 0.03);
    if (slow > 0.7 && sharp > 0.5) {
      sharp *= 0.75;
      slow = 0;
      resize();
    }
  };

  const settle = () => { yaw.to = pitch.to = 0; };
  const goTo = (i: number) => {
    const goal = clamp(i, 0, STOPS.length - 1);
    if (mapTo) {
      // From the map, land straight at the chosen stop
      mapTo = 0;
      p = from = to = goal;
      clock = 1;
      settle();
      return;
    }
    if (jump) return;
    settle();
    const moving = clock < 1;
    if (moving) {
      // A second tap means "get on with it"
      if (goal === to) hurry = 3.2;
      else jump = { to: goal, k: 0 };
      return;
    }
    if (goal === p) return;
    const pageBack = goal === p - 1 && p <= LAST_BOOK_STOP;
    if (goal === p + 1 || pageBack) {
      if (calm) { jump = { to: goal, k: 0 }; return; }
      from = p;
      to = goal;
      clock = 0;
      hurry = 1;
    } else jump = { to: goal, k: 0 };
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    time += dt;
    pace(dt);
    yaw.v += (yaw.to - yaw.v) * Math.min(1, dt * 6);
    pitch.v += (pitch.to - pitch.v) * Math.min(1, dt * 6);
    if (clock < 1) {
      clock = Math.min(1, clock + (dt * hurry) / LEG[Math.max(from, to)]);
      p = lerp(from, to, clock);
      if (clock === 1) p = from = to;
    }
    map = mapTo > map ? Math.min(mapTo, map + dt / 1.5) : Math.max(mapTo, map - dt / 1.5);
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize();
    draw(p, time, map);
    if (jump) {
      const before = jump.k;
      jump.k += dt / (calm ? 0.7 : 1.3);
      if (before < 0.5 && jump.k >= 0.5) {
        p = from = to = jump.to;
        clock = 1;
      }
      if (jump.k >= 1) jump = null;
    }
    veil.style.opacity = String(jump ? 1 - Math.abs(jump.k - 0.5) * 2 : 0);
    onFrame({ p, moving: clock < 1 || !!jump, target: jump ? jump.to : to, map, passing, pinned, pins });
  };

  // Jumps between far-apart places fade through fog-coloured paper
  const veil = document.createElement("div");
  veil.setAttribute("aria-hidden", "true");
  veil.style.cssText = "position:absolute;inset:0;background:#e9efec;opacity:0;pointer-events:none";
  canvas.after(veil);

  resize();
  return {
    goTo,
    next: () => goTo(clock < 1 ? to : p + 1 > STOPS.length - 1 ? 0 : p + 1),
    back: () => goTo(clock < 1 ? to : p - 1),
    setMap: (open) => { mapTo = open ? 1 : 0; settle(); },
    look: (dx, dy) => {
      yaw.to = clamp(yaw.to - dx * 0.0035, -0.75, 0.75);
      pitch.to = clamp(pitch.to + dy * 0.0025, -0.2, 0.5);
    },
    renderAt: (at, t, m = 0) => { yaw.v = pitch.v = 0; resize(); draw(at, t, m); },
    start: () => {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      veil.remove();
      camera.clear();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const mat of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) {
          (mat as THREE.MeshLambertMaterial).map?.dispose();
          mat.dispose();
        }
      });
      land.depth.dispose();
      renderer.dispose();
    },
  };
}

/** A page turn: slow to lift, quick through the middle, soft landing. */
function easeTurn(u: number) {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}
/** Pulls away and brakes gently, steady in between. */
function easeDrive(v: number) {
  const x = clamp(v);
  const r = 0.2;
  const k = 1 / (1 - r);
  if (x < r) return (k * x * x) / (2 * r);
  if (x > 1 - r) return 1 - (k * (1 - x) * (1 - x)) / (2 * r);
  return k * (x - r / 2);
}

/** The ride across the city, slowing right down for the bends on Lombard Street. 0 to 1 in, 0 to 1 out. */
const cityDrive = (() => {
  const [a, b] = [STOPS[LAST_BOOK_STOP].n, STOPS[MARINA_STOP].n];
  const N = 240;
  const cost = [0];
  for (let i = 0; i < N; i++) {
    const n = lerp(a, b, (i + 0.5) / N);
    cost.push(cost[i] + 1 + 1.9 * smooth(LOMBARD.from - 5, LOMBARD.from + 1, n) * (1 - smooth(LOMBARD.to - 1, LOMBARD.to + 5, n)));
  }
  return (v: number) => {
    const at = easeDrive(v) * cost[N];
    let i = 0;
    while (i < N - 1 && cost[i + 1] < at) i++;
    return clamp((i + (at - cost[i]) / (cost[i + 1] - cost[i])) / N);
  };
})();

/** What the robotaxi sees: rings from its sensor, and the path it has picked lit up on the road ahead. */
function makeSenses() {
  const group = new THREE.Group();
  const glow = () => new THREE.MeshBasicMaterial({ color: "#3fe0d2", transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const arrow = new THREE.ShapeGeometry(new THREE.Shape([[-0.5, 0], [0, 0.42], [0.5, 0], [0.5, 0.26], [0, 0.68], [-0.5, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)))).rotateX(-Math.PI / 2);
  const arrows = Array.from({ length: 9 }, () => new THREE.Mesh(arrow, glow()));
  const ring = new THREE.RingGeometry(0.94, 1, 48).rotateX(-Math.PI / 2);
  const rings = Array.from({ length: 3 }, () => new THREE.Mesh(ring, glow()));
  group.add(...arrows, ...rings);
  const update = (t: number, n: number, k: number) => {
    group.visible = k > 0.01;
    if (!group.visible) return;
    arrows.forEach((m, i) => {
      const ahead = 1.7 + ((i + ((t * 1.6) % 1)) * 0.95);
      roadAt(n + ahead, m.position);
      m.position.x += crooked(n + ahead);
      m.position.y += 0.26;
      m.rotation.set(Math.atan2(roadY(n + ahead + 0.5) - roadY(n + ahead - 0.5), 1), roadHeading(n + ahead) - Math.atan((crooked(n + ahead + 0.1) - crooked(n + ahead - 0.1)) / 0.2), 0, "YXZ");
      m.material.opacity = k * 0.9 * smooth(1.6, 2.6, ahead) * (1 - smooth(6.5, 10.2, ahead));
    });
    rings.forEach((m, i) => {
      const grow = (t * 0.5 + i / 3) % 1;
      roadAt(n, m.position);
      m.position.x += crooked(n);
      m.position.y += 1.65;
      m.scale.setScalar(0.6 + grow * 5);
      m.material.opacity = k * 0.7 * (1 - grow);
    });
  };
  return { group, update };
}
