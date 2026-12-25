# The long way up

A paper greeting card you can open. The front is an engraved lobster. Inside, three pop-up pages show San Francisco, the Palace of Fine Arts and the Golden Gate Bridge. Drive over the bridge and the card goes full screen: a paper coastline that folds up around the car all the way to Mendocino, then back into the card.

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
| Boats, waves, houses, trees | `lib/journey/scenery.ts` |

## How it works

- **One number runs the story.** `p` goes from 0 (closed card) to 9 (last page). `draw(p, time)` in `engine.ts` works out the whole picture from it, so any moment can be drawn on its own.
- **The pop-ups are real pop-up geometry.** `VFold` in `book.ts` solves the V-fold used in paper pop-up books, so every sheet stays rigid as the page turns.
- **The coast is a stack of contour sheets.** `coast.ts` cuts a height map into layers of card. A small shader keeps everything ahead of the car folded flat.
- **React only handles the words and buttons.** `components/Journey.tsx` starts the engine and passes it taps, scrolls and drags.
