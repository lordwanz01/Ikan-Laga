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

## Breeding odds (v208)
- Limited fish (`limitedFish`) can never breed: `mateProblem`.
- `breedOdds(a,b)` feeds both the menu and `makeBaby()`: same rarity 45/45, different 65 plainer / 25 rarer, always 10 surprise (`LUCKY_ODDS`). Every child hatches small and is raised; bred young pay 50 when grown (`grownPrize`), others 200.
- `eyeAt` now covers every design whose eye the search missed, checked for all 123.

## Tutorial, shop and bag (v207)
- `guide.js`: tutorial. `user.tut` 0-5 is the step, 9 (`DONE`) is finished; saves that already have fish count as finished. `plan[step]()` looks at the screen and returns [element, text]; the hand (`.hand`) and bar (`#coach`) follow it. `opens`/`shutTile` lock main menu buttons; Pembiakan opens with the first adult. Skip: gear, "Langkau tutorial". Owner test: UJIAN, "Cuba tutorial dari mula".
- `shop.js`: `SHELF` = six youngsters a day (2 Common, 2 Uncommon, 2 Rare; one male, one female each), design secret and preferably one the player lacks. Epic and better are never sold. `inventory()` is Beg Barang with use buttons; supplies are bought in the shop; the daily gift is in Misi & Ganjaran.
- New players start with `START` = 300 coins, so a grown fish cannot be bought at once.
- Care shows two bars; health (<60) and joy (<40) only when low.
