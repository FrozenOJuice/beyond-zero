# Beyond Zero

A browser-based vertical science documentary. Each visit opens at mean sea level. Phase 1 connects an ocean-surface scene with two reference points, the lower troposphere at +3,000 m and the edge of the ocean twilight zone at −1,000 m.

## Local review

Use Node.js 22.13+ on the 22.x line, or Node.js 24+ and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints, usually [localhost on port 5173](http://localhost:5173).

1. Use **Ascend** to reach the atmosphere. Press **↓** twice to travel back through the surface and into the ocean. **Home** returns to zero.
2. Try scrolling over the scene for intermediate positions. A downward wheel or an upward touch swipe descends. Reverse direction during a transition and watch the elevation readout retrace the route.
3. Open **Field note**, follow its scientific citation, then reopen the collected observation from **Field journal**. Reloading begins at the surface and preserves the journal in the current browser.
4. Use **Journey profile** for direct travel. The quality control in the footer offers low-power rendering. Enabling reduced motion in the OS makes travel immediate. Sound starts with an explicit click.

## Verification

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright serves the built `dist/` on loopback port 4173 and checks desktop Chromium and touch-emulated Chromium. Rebuild before running it after edits. To inspect this same production build yourself, run `npm run preview` after the tests finish. `npm run format` applies the shared Prettier rules.

## Deployment

Vercel can import this repository as a Vite project. The checked-in configuration uses `npm run build` and serves `dist/`. All imagery and fonts ship with the static app. Runtime services and environment variables are unnecessary.

## Project guide

- [Architecture and extension points](docs/architecture.md)
- [Visual and interaction standards](docs/visual-standards.md)
- [Scientific evidence and asset provenance](docs/science.md)
- [Development roadmap](docs/roadmap.md)
- [Contributor instructions](AGENTS.md)
