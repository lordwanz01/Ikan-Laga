# Ikan Laga V6

Static mobile-first game in Malay. Serve the repository root over HTTP. No build step. Keep the script order in index.html. Three.js r160 is vendored with THREE-LICENSE.txt.

- game.js handles movement, fishing, journal and the Canvas fallback.
- world.js renders the WebGL habitats, bucket, home and 360° inspection.
- life.js and shop.js handle care, breeding, competition and coins.

Preserve existing localStorage keys paya3 and bettaV4 and the 17 fish IDs. Test touch controls in portrait, catch and release, bucket transfer, feeding, reload persistence and the fallback. Run node --check on changed JS. Use a separate branch for changes. The live site has its own deployment step.

## Guidance, collection and resets (v206)
- `nextCare(id)` (wide.js) picks the one thing to do for a fish; `nextStep()` picks it for the whole game (gold `#todo` button on the main menu). Keep both to a few words.
- The collection and shop are grouped by rarity, Common first. In the collection unfound fish are dark, and Epic/Legendary/Mythic show only "?" (`secret`).
- The beauty contest is closed: `SHOW_OPEN=false` in stage.js. `window.allPlaces` (owner test menu) opens it.
- Resetting one account on the server: move `data` to `old`, write a blank save with a new `wipe` value and `rev+1`. A phone already on that account takes it without asking.
- `eyeAt` in grow.js holds eye positions the search cannot find; check new Common fish.
