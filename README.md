# Beyond Zero

A browser-based vertical science documentary. Each visit opens at mean sea level. Phase 2 follows a sunrise from rolling ocean swells to a marine cloud deck at +3,000 m or a sunlit tropical reef at −12 m. Three original scene illustrations, custom optical shaders and a swimming chromis school share one reversible journey.

## Local review

Use Node.js 22.13+ on the 22.x line, or Node.js 24+ and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints, usually [localhost on port 5173](http://localhost:5173).

1. Watch the sunrise reflection move across the swell. Use **Ascend** to pass through haze and reach the cloud deck. Press **↓** twice to travel back through the surface and into the ocean. **Home** returns to zero.
2. Try scrolling over the scene for intermediate positions. A downward wheel or an upward touch swipe descends. Reverse direction during a transition and watch the waterline recede across the lens. At the reef, look for passing fish and moving caustics across the coral.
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
- [Desktop and mobile screenshot review](docs/visual-review.md)
- [Artwork and licenses](docs/artwork.md)
- [Visual and interaction standards](docs/visual-standards.md)
- [Scientific evidence and asset provenance](docs/science.md)
- [Development roadmap](docs/roadmap.md)
- [Contributor instructions](AGENTS.md)
