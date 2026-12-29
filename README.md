# Merry Christmas, Mom

A paper greeting card you can open. The front is an engraved lobster. Inside is a pop-up San Francisco. A driverless car takes you up Divisadero and down Lombard to the Marina, then the rental car heads for the Golden Gate and up a coastline that folds up around it, all the way to a cottage in Mendocino. After a few days there, the way home runs through the redwoods and Healdsburg, then a day in the city: e-bikes to Ocean Beach, robot massages and dinner. The camera pulls out to show the whole trip on the map, and the last page asks where to go next.

```bash
npm install
npm run dev
```

## Getting around

| To do this | Do this |
| --- | --- |
| Go to the next place | Tap or click anywhere, scroll down, swipe up, or press → |
| Go back | Scroll up, swipe down, or press ← |
| Look around | Drag |
| Jump to a place | Use the road at the bottom, or open the map (M) |

## Changing things

Everything is drawn in code. There are no image or 3D model files.

| To change | Edit |
| --- | --- |
| Names, captions and prompts | `lib/journey/stops.ts` |
| How the people and the dog look | `lib/journey/people.ts` |
| The pop-up pages | `lib/journey/spreads.ts` |
| The lobster | `lib/journey/lobster.ts` |
| The cars | `lib/journey/vehicles.ts` |
| Weather, light and time of day at each stop | `AIR` in `lib/journey/atmosphere.ts` |
| Camera framing at each stop | `HEROES` in `lib/journey/engine.ts` |
| The shape of the coast and road | `lib/journey/coast.ts` |
| The city | `lib/journey/city.ts` |
| The Marina | `lib/journey/marina.ts` |
| The next adventures on the signpost | `NEXT` in `lib/journey/stops.ts` |
| The side-on bridge | `lib/journey/bridge.ts` |
| The oyster farm | `lib/journey/tomales.ts` |
| The cottage | `lib/journey/cottage.ts` |
| The rock, the art center, the headlands and Big River | `lib/journey/mendocino.ts` |
| The drive home and Little Saint | `lib/journey/inland.ts`, `lib/journey/redwoods.ts` |
| The park, the bikes, Ocean Beach and the N | `lib/journey/park.ts` |
| The Palace Hotel | `lib/journey/palace.ts` |
| How long each leg takes, in seconds | `LEG` in `lib/journey/engine.ts` |
| Everything else along the road | `lib/journey/scenery.ts` |

## How it works

- **One number runs the story.** `p` goes from 0 (closed card) up to the last page, one whole step per stop. `draw(p, time)` in `engine.ts` works out the whole picture from it, so any moment can be drawn on its own.
- **The pop-ups are real pop-up geometry.** `VFold` in `book.ts` solves the V-fold used in paper pop-up books, so every sheet stays rigid as the page turns.
- **The coast is a stack of contour sheets.** `coast.ts` cuts a height map into layers of card. A small shader keeps everything ahead of the car folded flat.
- **The way home has its own sets.** Highway 128, the park and the hotel are separate stages. `CUTS` in `away.ts` says where each one comes on, behind a bank of paper fog.
- **React only handles the words and buttons.** `components/Journey.tsx` starts the engine and passes it taps, scrolls and drags.
