# Ikan Laga – Malaysian Bettarian V11

V11 lives in v11/. The repository root contains the earlier V6 game. Work inside v11/ for the live aquarium. Serve it with python3 -m http.server 8080 --directory v11 and open http://localhost:8080/. No build or external dependencies.

## Source map
- index.html loads reef.js, lobby.js, intro.js and wide.js in that order. They share globals. Keep the matching CSS.
- reef.js handles fish selection, poses and swimming. pose() keeps the first 300 pixels of the normalized 1000px canvas rigid. The body wave begins behind the gills and travels to the tail. Preserve the head, eyes and the 95 approved fish designs.
- wide.js handles the landscape lobby, individual care, slots, items, fish records and drawLive(). intro.js reuses pose() for Gold Eclipse.
- lobby.js handles local saves, shop, player and missions. Preserve the ikan-laga-v10 storage key, existing records, balances, and zero-based catalog IDs. fish/1.webp to fish/95.webp and thumb/ (use thumbImg() in lists) map to IDs 0 to 94. The V6 saves are separate.
- arena.js and arena.css hold Laga Ikan: ten rivals, duelMove() and arenaStep() are the rules, drawArena() the view. Progress is in user.arena. Losing fish give up; keep it bloodless.
- Each rival has a style (rivals[n][8]) that arenaStep() reads through has(). sound.js makes every sound with Web Audio; call sfx(name).
- breed.js and breed.css hold Pembiakan and load last. Home-bred fish use owned IDs from 100 up; always go through designOf(), fishImg() and fishName(), never catalog[id]. user.brood holds the current brood.
- explore.js and explore.css hold Eksplorasi, a top-down walk through five swamps. explore/ holds its 21 pictures (map1-5 at 3:2, walk1-4, scoop, basket, items); the maps are final art, walk1-4, scoop and basket come from one final photo of the player (hat centre at 49% of the height, basket centre at 20%), leaf1-3 and tuft1-3 are cut out of the maps, mud, grass, twig, plastic, bottle, can, coin and rice1-4 are also final (rice1-4 are arranged from one plant); do not use canvas filters there, they are slow and missing on iPhones; shores in explore.js marks the open water of each map. place/ has the V6 habitats, used in the menu. Wild fish go through adopt() in breed.js. sawah.js replaces the top view for place 0 (Sawah Padi) with a first-person walk through tall rice: a WebGL water floor (drawLake) with 2D rice, banks and hands on top. Fish are never shown, only bubbles, stirs and shaking rice. quality drops by itself on slow phones. beasts.js (after sawah.js) adds the python that guards a rare fish (a short scene, then hold Sodok only while it looks away; a bite darkens the screen, no jump scare), eels and leeches; snake1 (head from the front), snake2 (strike), snakeskin (body strip, repeats sideways), eel and leech are final art. pano.webp wraps all the way round. Load it after explore.js. user.trip stores trips left (nets), their refill clock and the bucket of unsorted catches. walkStep(), scoopAt(), sweep() and basketStep() are the rules. Mythic is the letter M in types (wide.js): never sold, only in red bubbles, which appear naturally only once a Mythic design exists.
- Competition is a preview. No cloud sync.

## Checks
Run node --check on each JS file. Test portrait to landscape, first free fish, collection switching, care, inventory, slots, purchases and reload. In close-up compare two frames of all 95 fish. Heads should stay stable while bodies and tails move.

Based on the deployed Sites source 6ed40e19310c428c9f59aa9ba3e2726125188305. GitHub changes need a separate deployment to the original Site. Keep player data and credentials out of Git.
- Snake gaze: drawGaze() in beasts.js shows an eye over its head (green shut, yellow half, red open), and #scoop takes the same colour through data-gaze. Never show its face while it looks away.
