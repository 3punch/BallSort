# The Sanctuary Collection

Three original AI-generated illustrations created for this project using the image-generation tool:

- `moonlit-sanctuary.png`: plum atelier, moonlight, ginger and tuxedo cats.
- `forest-sanctuary.png`: fern reading nook, misty pines, white and silver cats.
- `cocoa-sanctuary.png`: rainy café, Siamese and calico cats.

These are editable source masters, **not runtime assets**. No third-party photographs or externally hosted art is used. The artwork is decorative; game-state information and breed distinctions remain in accessible HTML/vector UI, never baked into images.

Run `npm run assets:build` after editing a master. The Sharp pipeline rotates/crops to 3:2, strips metadata and produces three WebP widths per theme (320, 640, 960). Commit the outputs and manifest together. `npm run assets:check` reads the actual encoded files, verifies geometry/metadata and enforces size budgets (25 / 75 / 130 kB per width; 420 kB for the complete pack).

The browser chooses a single resolution via `srcset`/`sizes`; theme previews lazy-load only when settings open. Theme changes do not change game state. Vite fingerprints runtime files for cache invalidation. Original source PNGs are outside the public directory and are not included in the production build.
