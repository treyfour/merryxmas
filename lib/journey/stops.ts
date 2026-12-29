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
  /** Where its pin goes on the map, east and north, when it is not on the coast road. */
  spot?: [x: number, n: number];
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
    line: "Up Divisadero, down Lombard. Now for our own wheels.",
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
    invite: "Follow the sunset to our cabin",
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
    name: "Mendocino Headlands",
    line: "Wind, spray, and the whole ocean to ourselves.",
    invite: "Walk out to the headlands",
    travelling: "Walking the headlands",
    n: 474,
    car: 471,
    pin: "",
  },
  {
    id: "big-river",
    name: "Big River Beach",
    line: "Bouncy sand, new friends, and birds to chase.",
    invite: "Cross the highway to Big River",
    travelling: "Following the river inland",
    n: 455,
    car: 471,
    pin: "",
  },
  {
    id: "little-saint",
    chapter: "The way home",
    name: "Lunch at Little Saint",
    line: "Healdsburg. Red menu, warm light, flowers by the door.",
    invite: "Head home through the redwoods",
    travelling: "Driving home on Highway 128",
    n: 471,
    spot: [92, 246],
    pin: "Healdsburg",
  },
  {
    id: "blue-heron-lake",
    chapter: "One more day in the city",
    name: "Blue Heron Lake",
    line: "Two e-bikes, one basket, one very good passenger.",
    invite: "Back over the bridge to the park",
    travelling: "Driving back to the city",
    n: 471,
    pin: "",
  },
  {
    id: "ocean-beach",
    name: "Ocean Beach",
    line: "Hook Fish on the sand. Marley raced the waves and won.",
    invite: "Ride through the park to the sea",
    travelling: "Riding to Ocean Beach",
    n: 471,
    spot: [-47, -150],
  },
  {
    id: "palace-hotel",
    name: "The Palace Hotel",
    line: "A robot massage for Mom. Nobody in that one, either.",
    invite: "Catch the N back downtown",
    travelling: "Taking the N downtown",
    n: 471,
    pin: "",
  },
  {
    id: "pied-piper",
    name: "Dinner at the Pied Piper",
    line: "One big golden painting, and the best company.",
    invite: "Go down to dinner",
    travelling: "Through the garden court",
    n: 471,
    pin: "",
  },
  {
    id: "whole-way",
    chapter: "The whole trip",
    name: "Our whole trip",
    line: "Up the coast, home through the redwoods, together the whole time.",
    invite: "See everywhere we went",
    travelling: "Rising over San Francisco",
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
  { name: "Up Divisadero", from: -172, to: -150 },
  { name: "Lombard Street", from: -146, to: -121 },
  { name: "Down to the Marina", from: -120, to: -108 },
  { name: "The Presidio", from: -84, to: -42 },
  { name: "The Russian River", from: 208, to: 228 },
  { name: "Over Big River", from: 432, to: 458 },
];

/** The same, for the places off the coast road. These go by where we are in the story. */
const passingFrom = (id: string, name: string, from: number, to: number) => ({ name, from: stopAt(id) + from, to: stopAt(id) + to });
export const PASSING_LATER = [
  passingFrom("little-saint", "The Navarro redwoods", -0.84, -0.5),
  passingFrom("little-saint", "Geyserville", -0.44, -0.24),
  passingFrom("blue-heron-lake", "Back over the Golden Gate", -0.8, -0.46),
  passingFrom("ocean-beach", "Golden Gate Park", -0.8, -0.42),
  passingFrom("ocean-beach", "The windmill", -0.36, -0.2),
  passingFrom("palace-hotel", "The N Judah", -0.92, -0.68),
  passingFrom("pied-piper", "The garden court", -0.7, -0.3),
];

/** Chapters, and the stop each one starts at. */
export const CHAPTERS = STOPS.flatMap((s, i) => (s.chapter ? [{ name: s.chapter, from: i }] : []));
/** Which chapter a stop belongs to, and which step of it this is. */
export function stepOf(stop: number) {
  let c = CHAPTERS.length - 1;
  while (c > 0 && CHAPTERS[c].from > stop) c--;
  const { name, from } = CHAPTERS[c];
  return { chapter: name, step: stop - from + 1, steps: (CHAPTERS[c + 1]?.from ?? STOPS.length) - from };
}

export function stopAt(id: string) {
  return STOPS.findIndex((s) => s.id === id);
}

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
