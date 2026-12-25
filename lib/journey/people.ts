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

/** Cosy, on the sofa. */
export const HOME: [Look, Look] = [
  { ...tall, jacket: "#c4553a", trousers: "#57606b" },
  { ...silver, jacket: "#3f8f95", trousers: "#23222b" },
];

export const DOG = { coat: "#f3dfc0", patch: "#d9a872", bandana: "#3f77c4", stripe: "#e2502e", leash: "#2f7fe0" };
