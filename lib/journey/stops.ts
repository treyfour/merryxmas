/**
 * The story, in order. Change names and lines here; nothing else needs to move.
 * `n` is how far north the stop sits along the paper coast (see coast.ts).
 */
export type Stop = {
  id: string;
  /** Starts a new chapter, with its own dot on the road along the bottom. */
  chapter?: string;
  name: string;
  line: string;
  /** Shown on the "next" ticket while standing at the stop before this one. */
  invite: string;
  /** Shown on the ticket while travelling to this stop. */
  travelling: string;
  n: number;
  /** Where the car waits, when we have walked on from it. */
  car?: number;
  /** What the map calls it, when that differs from the name. Empty leaves it off the map. */
  pin?: string;
};

export const STOPS: Stop[] = [
  {
    id: "card",
    chapter: "Front of the card",
    name: "",
    line: "",
    invite: "Back to the cover",
    travelling: "Closing the card",
    n: -203,
  },
  {
    id: "san-francisco",
    chapter: "San Francisco",
    name: "San Francisco",
    line: "Our ride is here. There is nobody in it.",
    invite: "Open the card",
    travelling: "Opening the card",
    n: -203,
  },
  {
    id: "marina",
    name: "The Marina",
    line: "Up Divisadero, down to the water. Now for our own wheels.",
    invite: "Hop in the Waymo",
    travelling: "The Waymo is driving",
    n: -102,
  },
  {
    id: "golden-gate",
    chapter: "Up the coast",
    name: "Golden Gate Bridge",
    line: "Bags in the back, lobster on the roof, city behind us.",
    invite: "Pick up the rental car",
    travelling: "Heading for the bridge",
    n: -12,
  },
  {
    id: "tomales-bay",
    name: "Tomales Bay",
    line: "Oysters straight off the dock. Shuck your own.",
    invite: "Cross the bridge",
    travelling: "Driving to Tomales Bay",
    n: 84.5,
  },
  {
    id: "bodega-bay",
    name: "Bodega Bay",
    line: "Rain on the harbor, and quite a lot of birds.",
    invite: "Drive on to Bodega Bay",
    travelling: "Driving to Bodega Bay",
    n: 166,
  },
  {
    id: "jenner",
    name: "Jenner",
    line: "High cliffs, huge waves, hoods up. Marley keeps lookout.",
    invite: "Cross the Russian River to Jenner",
    travelling: "Driving to Jenner",
    n: 254,
  },
  {
    id: "heritage-house",
    chapter: "Mendocino",
    name: "Heritage House",
    line: "We made it. Lights on, fire going.",
    invite: "Drive through the redwoods to our cabin",
    travelling: "Driving to the cabin",
    n: 413,
  },
  {
    id: "rocks",
    name: "The rock with a hole",
    line: "The tide went out, and there it was.",
    invite: "Wake up and walk Marley",
    travelling: "Walking out to the cliffs",
    n: 395,
    car: 413,
    pin: "",
  },
  {
    id: "art-center",
    name: "Mendocino Art Center",
    pin: "Mendocino",
    line: "Sculptures on the lawn. Marley preferred the lawn.",
    invite: "Drive into Mendocino",
    travelling: "Driving into Mendocino",
    n: 471,
  },
  {
    id: "headlands",
    name: "The headlands",
    line: "Tide pools high above the sea, filled by the spray.",
    invite: "Walk out to the headlands",
    travelling: "Following the path to the edge",
    n: 474,
    car: 471,
    pin: "",
  },
  {
    id: "big-river",
    name: "Big River Beach",
    line: "Bouncy sand, new friends, and birds to chase.",
    invite: "Head down to Big River",
    travelling: "Heading down to the beach",
    n: 455,
    car: 471,
    pin: "",
  },
  {
    id: "whole-way",
    chapter: "The whole drive",
    name: "Our whole drive",
    line: "One coast, one car, one very happy dog.",
    invite: "See how far we came",
    travelling: "Rising over Mendocino",
    n: 471,
  },
  {
    id: "merry-christmas",
    chapter: "Where to next?",
    name: "Where to next, Mom?",
    line: "Merry Christmas. You pick, we'll drive.",
    invite: "Plan the next one",
    travelling: "Back to the card",
    n: 471,
  },
];

/** Places we pass without stopping. Their names show while the car goes by. */
export const PASSING = [
  { name: "Driving itself", from: -200, to: -176 },
  { name: "Up Divisadero", from: -172, to: -151 },
  { name: "Down to the Marina", from: -146, to: -114 },
  { name: "The Presidio", from: -84, to: -42 },
  { name: "The Russian River", from: 208, to: 228 },
  { name: "The redwoods", from: 290, to: 352 },
  { name: "Over Big River", from: 432, to: 458 },
];

/** Chapters, and the stop each one starts at. */
export const CHAPTERS = STOPS.flatMap((s, i) => (s.chapter ? [{ name: s.chapter, from: i }] : []));
/** How far along the row of chapters we are, for the little car. 0 to 1. */
export function chapterProgress(p: number) {
  let c = CHAPTERS.length - 1;
  while (c > 0 && CHAPTERS[c].from > p) c--;
  const next = CHAPTERS[c + 1]?.from ?? CHAPTERS[c].from + 1;
  return Math.min(1, (c + (p - CHAPTERS[c].from) / (next - CHAPTERS[c].from)) / (CHAPTERS.length - 1));
}

export const stopAt = (id: string) => STOPS.findIndex((s) => s.id === id);

/** Stops up to and including this one happen on the pop-up pages. */
export const LAST_BOOK_STOP = stopAt("san-francisco");
/** Where the driverless ride drops us off. */
export const MARINA_STOP = stopAt("marina");
/** The zoom out from the last place to the whole route. */
export const MAP_STOP = stopAt("whole-way");
/** Stops from here on are back in the card. */
export const FINALE_STOP = stopAt("merry-christmas");

/** The signpost on the last page: where the next drives could go. */
export const NEXT = ["Somewhere snowy", "Somewhere sunny", "More oysters"];
