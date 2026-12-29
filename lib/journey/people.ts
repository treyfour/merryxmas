/**
 * The travellers, as paper dolls. Change the colours, hair and clothes here
 * and every scene updates. Each has a city outfit and a coast outfit.
 */
export type Look = {
  skin: string;
  hair: string;
  longHair?: boolean;
  jacket: string;
  /** Horizontal stitching, for a puffer jacket. */
  quilted?: string;
  /** Jacket hood worn up, in this colour. */
  hood?: string;
  /** Knitted hat with two braided ties. */
  knitHat?: { main: string; pattern: string };
  /** Peak of a cap. */
  cap?: string;
  sunglasses?: boolean;
  /** Colour of the sunglasses, when not black. */
  lens?: string;
  /** Clear glasses, with frames in this colour. */
  glasses?: string;
  scarf?: string;
  trousers: string;
  /** 1 is average height. */
  height: number;
};

const tall = { skin: "#eab493", hair: "#3b2a22", height: 1.1 };
const silver = { skin: "#f2c4a8", hair: "#e6e3dc", longHair: true, height: 0.94 };

export const CITY: [Look, Look] = [
  { ...tall, jacket: "#a9b391", trousers: "#7e8894", sunglasses: true },
  { ...silver, jacket: "#2d3350", trousers: "#2d3350", scarf: "#5fc0bd", sunglasses: true },
];

export const COAST: [Look, Look] = [
  { ...tall, jacket: "#3f4b5e", quilted: "#2c3546", hood: "#3f4b5e", knitHat: { main: "#d9482c", pattern: "#f3e6d2" }, trousers: "#57606b" },
  { ...silver, jacket: "#2e2a33", hood: "#2e2a33", cap: "#ee93ad", trousers: "#23222b" },
];

/** Out walking in Mendocino, on the bright days. */
export const WALK: [Look, Look] = [
  { ...tall, jacket: "#27303f", quilted: "#151b26", trousers: "#57606b", sunglasses: true, lens: "#c9772e" },
  { ...silver, jacket: "#2b2630", cap: "#bd6d8b", scarf: "#9c2f3d", trousers: "#23222b" },
];

/** Lunch in Healdsburg and dinner at the Palace: coats off. */
export const TABLE: [Look, Look] = [
  { ...tall, jacket: "#5d7488", trousers: "#3c4652" },
  { ...silver, jacket: "#cfc3b8", scarf: "#2a9a94", glasses: "#4a2f2a", trousers: "#23222b" },
];
/** The park and Ocean Beach. */
export const PARK: [Look, Look] = [
  { ...tall, jacket: "#c3cbb4", cap: "#6f7a75", trousers: "#57606b" },
  { ...silver, jacket: "#26232b", quilted: "#3d3944", cap: "#bd6d8b", scarf: "#9c2f3d", trousers: "#1f1e26" },
];

export const DOG = { coat: "#f3dfc0", patch: "#d9a872", bandana: "#3f77c4", stripe: "#e2502e", leash: "#2f7fe0" };
