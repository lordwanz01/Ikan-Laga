# Ikan Laga V6

Static mobile-first game in Malay. Serve the repository root over HTTP. No build step. Keep the script order in index.html. Three.js r160 is vendored with THREE-LICENSE.txt.

- game.js handles movement, fishing, journal and the Canvas fallback.
- world.js renders the WebGL habitats, bucket, home and 360° inspection.
- life.js and shop.js handle care, breeding, competition and coins.

Preserve existing localStorage keys paya3 and bettaV4 and the 17 fish IDs. Test touch controls in portrait, catch and release, bucket transfer, feeding, reload persistence and the fallback. Run node --check on changed JS. Use a separate branch for changes. The live site has its own deployment step.
