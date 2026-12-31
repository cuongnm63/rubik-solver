# Rubik Solver

Take a photo of each side of a Rubik's cube, let the app read the colors, and follow the steps to solve it.

The app is a PWA for phones, with no separate desktop layout. Everything is planned to run in the browser: no server, no account, and photos never leave your device.

> **Status:** early development. A 2x2 can be photographed, checked and solved by following a 3D cube one turn at a time. The 2x2 cube comes first, and 3x3 support is planned for later.

## How it will work

1. **Capture**: line up each of the 6 faces with an on-screen grid and take a photo, or upload images. The app shows how to turn the cube between shots.
2. **Detect**: sample the middle of each sticker and group all stickers into 6 colors.
3. **Review**: check all six sides next to your photos and tap any sticker to correct it. Impossible cubes are flagged.
4. **Solve**: find the solution.
5. **Follow along**: step forward and back through the moves on a 3D cube, described in plain words instead of move notation.

The app speaks English and Vietnamese. It follows the phone's language, and a button on every screen switches. All wording is in `src/i18n/text.ts`.

## Design notes

### Capture order matters

A 2x2 has no fixed center stickers, so a photo alone does not say which face it is or which way up it was held. The app therefore guides the capture order and orientation.

### Color detection

Lighting shifts colors, and red/orange and white/yellow are easy to confuse. Instead of comparing against a fixed palette, the app compares stickers with each other: on a 2x2, the 24 stickers must split into 6 groups of exactly 4. Detection will not always be perfect, which is why there is a review step.

### Solving

| Cube | States | Approach |
| --- | --- | --- |
| 2x2 | 3,674,160 | Shortest solution, at most 11 moves (a half turn counts as one move) |
| 3x3 | about 4.3 × 10^19 | To be decided; needs a different algorithm, such as Kociemba's two-phase |

Capture, color detection, review and playback should take the cube size as a parameter, so that adding 3x3 mostly means adding a solver.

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
npm run package  # build, then zip it for upload to Cloudflare Workers
```

The app is served from `/rubix-solve/`, set by `base` in `vite.config.ts`. The zip needs `_headers` next to the `rubix-solve` folder: Cloudflare's upload form drops a folder that everything is in.

## Roadmap

- [x] Project setup (mobile PWA)
- [x] 2x2 cube model and solver
- [x] Guided capture and image upload
- [x] Color detection and manual correction
- [x] 3D step-by-step playback
- [ ] 3x3 support
