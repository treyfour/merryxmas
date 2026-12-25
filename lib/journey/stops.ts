/**
 * The story, in order. Change names and lines here; nothing else needs to move.
 * `n` is how far north the stop sits along the paper coast (see coast.ts).
 */
export type Stop = {
  id: string;
  name: string;
  line: string;
  /** Shown on the "next" ticket while standing at the stop before this one. */
  invite: string;
  /** Shown on the ticket while travelling to this stop. */
  travelling: string;
  n: number;
  /** What the map calls it, when that differs from the name. */
  pin?: string;
};

export const STOPS: Stop[] = [
  {
    id: "card",
    name: "",
    line: "",
    invite: "Back to the cover",
    travelling: "Closing the card",
    n: -158,
  },
  {
    id: "san-francisco",
    name: "San Francisco",
    line: "First, a ride in a car with no driver.",
    invite: "Open the card",
    travelling: "Opening the card",
    n: -158,
  },
  {
    id: "golden-gate",
    name: "Golden Gate Bridge",
    line: "Out of the city and into the fog.",
    invite: "Drive through the city",
    travelling: "Driving to the Golden Gate",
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
    name: "Heritage House",
    pin: "Mendocino",
    line: "Fire lit, movie on.",
    invite: "Drive through the redwoods to Mendocino",
    travelling: "Driving to Mendocino",
    n: 431,
  },
  {
    id: "whole-way",
    name: "Mendocino, California",
    line: "All the way up the coast from San Francisco.",
    invite: "See how far we came",
    travelling: "Rising over Mendocino",
    n: 431,
  },
  {
    id: "merry-christmas",
    name: "Merry Christmas, Mom",
    line: "San Francisco to Mendocino, the long way.",
    invite: "Finish the card",
    travelling: "Back to the card",
    n: 431,
  },
];

/** Places we pass without stopping. Their names show while the car goes by. */
export const PASSING = [
  { name: "The Presidio", from: -84, to: -42 },
  { name: "The Russian River", from: 208, to: 228 },
  { name: "The redwoods", from: 290, to: 352 },
];

/** Stops up to and including this one happen on the pop-up pages. */
export const LAST_BOOK_STOP = 1;
/** Stops from here on are back in the card. */
export const FINALE_STOP = 8;
/** The zoom out from the cottage to the whole route. */
export const MAP_STOP = 7;
