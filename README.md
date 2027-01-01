# Rubik Solver

Take a photo of each side of a Rubik's cube, let the app read the colors, and follow the steps to solve it.

The app is a PWA for phones, with no separate desktop layout. Everything is planned to run in the browser: no server, no account, and photos never leave your device.

> **Status:** early development. A 2x2 or 3x3 can be photographed, checked and solved by following a 3D cube one turn at a time.

## How it will work

1. **Capture**: choose 2x2 or 3x3, then line up each of the 6 faces with an on-screen grid and take a photo, or upload images. The app shows how to turn the cube between shots.
2. **Detect**: sample the middle of each sticker and group all stickers into 6 colors.
3. **Review**: check all six sides next to your photos and tap any sticker to correct it. Impossible cubes are flagged.
4. **Solve**: find the solution.
5. **Follow along**: step forward and back through the moves on a 3D cube, described in plain words instead of move notation.

The app speaks English and Vietnamese. It follows the phone's language, and a button on every screen switches. All wording is in `src/i18n/text.ts`.

## Design notes

### Capture order matters

A photo alone does not say which way up a side was held, and on a 2x2, which has no fixed centers, not even which side it is. The app therefore guides the capture order and orientation.

### Color detection

Lighting shifts colors, and red/orange and white/yellow are easy to confuse. Instead of comparing against a fixed palette, the app compares stickers with each other: on a 2x2, the 24 stickers must split into 6 groups of exactly 4. On a 3x3 it is 54 stickers in groups of 9, and the six centers must all differ. Detection will not always be perfect, which is why there is a review step.

### Solving

| Cube | States | Approach |
| --- | --- | --- |
| 2x2 | 3,674,160 | Shortest solution, at most 11 moves (a half turn counts as one move) |
| 3x3 | about 4.3 × 10^19 | Kociemba's two-phase algorithm, searching for few quarter turns: usually 24 to 28, not always the fewest |

Capture, color detection, review and playback take the cube size as a parameter. `src/cube/solver.ts` picks the solver.

### Camera access

Browsers only allow camera access on HTTPS or `localhost`. Testing on a phone over the local network needs HTTPS, which `npm run dev:phone` provides with a self-signed certificate (the browser shows a warning to accept). Uploading images does not need it.

## Tech stack

Vite, React and TypeScript, with `vite-plugin-pwa` for installing and offline use, and Vitest for tests.

```bash
npm install
npm run dev      # dev server
npm run dev:phone  # dev server over HTTPS on the local network, for a phone's camera
npm test         # tests
npm run lint
npm run build    # type-check and production build
```

The app runs at https://codebyc.com/rubix-solve/. Every push to `main` is tested, built and deployed there by Cloudflare Workers Builds, using `wrangler.jsonc`. The path is set in both `vite.config.ts` and `wrangler.jsonc`.

## Roadmap

- [x] Project setup (mobile PWA)
- [x] 2x2 cube model and solver
- [x] Guided capture and image upload
- [x] Color detection and manual correction
- [x] 3D step-by-step playback
- [x] 3x3 support
