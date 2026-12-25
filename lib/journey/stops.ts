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
};

export const STOPS: Stop[] = [
  {
    id: "card",
    name: "",
    line: "",
    invite: "Back to the cover",
    travelling: "Closing the card",
    n: -52,
  },
  {
    id: "san-francisco",
    name: "San Francisco",
    line: "It starts with a ride in a car that has no driver.",
    invite: "Open the card",
    travelling: "Opening the card",
    n: -52,
  },
  {
    id: "palace",
    name: "Palace of Fine Arts",
    line: "Past the lagoon, then into the trees of the Presidio.",
    invite: "Turn the page to the Palace of Fine Arts",
    travelling: "Turning the page",
    n: -38,
  },
  {
    id: "golden-gate",
    name: "Golden Gate Bridge",
    line: "Out of the city and into the fog.",
    invite: "Turn the page to the Golden Gate",
    travelling: "Turning the page",
    n: -14,
  },
  {
    id: "tomales-bay",
    name: "Tomales Bay",
    line: "Oysters grow in floating rows, right out on the water.",
    invite: "Drive over the bridge",
    travelling: "Driving to Tomales Bay",
    n: 92,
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
    id: "redwoods",
    name: "The redwoods",
    line: "The road ducks inland and the trees take over.",
    invite: "Turn into the redwoods",
    travelling: "Driving into the redwoods",
    n: 330,
  },
  {
    id: "mendocino",
    name: "Mendocino",
    line: "Made it. Pizza tonight.",
    invite: "Drive the last stretch to Mendocino",
    travelling: "Driving to Mendocino",
    n: 436,
  },
  {
    id: "merry-christmas",
    name: "Merry Christmas",
    line: "San Francisco to Mendocino, the long way.",
    invite: "Finish the card",
    travelling: "Back to the card",
    n: 436,
  },
];

/** Stops up to and including this one happen on the pop-up pages. */
export const LAST_BOOK_STOP = 3;
/** Stops from here on are back in the card. */
export const FINALE_STOP = 9;
