import { FINALE_STOP, LAST_BOOK_STOP, MAP_STOP, stopAt } from "./stops";

/** Which set is on stage. */
export type SetName = "book" | "coast" | "inland" | "park" | "palace";

const LUNCH = stopAt("little-saint");
const LAKE = stopAt("blue-heron-lake");
const HOTEL = stopAt("palace-hotel");

/** Where in the story each set comes on, how long the fog takes either side, and what it is. */
export const CUTS: { p: number; fog: number; set: SetName }[] = [
  { p: 0, fog: 0, set: "book" },
  { p: LAST_BOOK_STOP + 0.16, fog: 0.08, set: "coast" },
  { p: LUNCH - 0.89, fog: 0.07, set: "inland" },
  // One look at the bridge on the way back, then into the park
  { p: LAKE - 0.86, fog: 0.09, set: "coast" },
  { p: LAKE - 0.4, fog: 0.09, set: "park" },
  { p: HOTEL - 0.62, fog: 0.1, set: "palace" },
  { p: MAP_STOP - 0.88, fog: 0.09, set: "coast" },
  { p: FINALE_STOP - 0.55, fog: 0.24, set: "book" },
];

export const setAt = (p: number) => {
  let i = CUTS.length - 1;
  while (i > 0 && p <= CUTS[i].p) i--;
  return CUTS[i].set;
};
/** How closed the paper fog is around each change of set. 0 to 1. */
export const fogAt = (p: number) => CUTS.reduce((m, c) => (c.fog ? Math.max(m, Math.min(1, Math.max(0, (1 - Math.abs(p - c.p) / c.fog) * 1.6))) : m), 0);
