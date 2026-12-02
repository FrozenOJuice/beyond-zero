# Beyond Zero

A browser-based vertical science documentary. Each visit opens at mean sea level. Ascend through Earth orbit and the Moon to the planets, nearby stars and distant galaxies, or descend through a sunlit reef, migrating midwater schools and an abyssal whale fall to Challenger Deep at approximately −10,935 m. Each habitat has a field study and a cited, browser-local journal.

## Local review

Use Node.js 22.13+ on the 22.x line, or Node.js 24+ and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints, usually [localhost on port 5173](http://localhost:5173).

1. Watch the sunrise reflection move across the swell. Use **Ascend** to pass through haze and reach the cloud deck. Press **↓** twice to travel back through the surface and into the ocean. **Home** returns to zero.
2. Try scrolling over the scene for intermediate positions. A downward wheel or an upward touch swipe descends. Reverse direction during a transition and watch the waterline recede across the lens. At the reef, look for passing fish and moving caustics across the coral.
3. Select **Trace the swell**, **Sample the clouds** or **Follow the light** at its destination. Drag or tap the slider, or use the arrow keys, Home and End while it has focus. Compare the instrument with the scene. **Journal & source** opens the evidence for the study. Close the note to resume at the same reading. The journal lets you browse every place or revisit your reading history after a reload.
4. Open **Journey map** for direct travel to any of the thirteen viewpoints. On a wide screen, the map beside the scene is interactive too. Use the eye icon for an unobstructed view. Tap the scene or press Escape to restore the interface.
5. Let an introduction fade, then use **Show environment details** to bring it back. The settings button at the right of the toolbar can keep introductions visible or enable low power. OS reduced motion also provides still compositions and immediate navigation.
6. Below the reef, choose **Track the migration** and scrub across 18:00. At midnight, toggle **Observation light** and compare the three living-light behaviors. At the whale fall, move between the three time intervals. At Challenger Deep, sound the water column and compare its depth with Everest. Your probe and the camera have separate readings.
7. Above the cloud deck, trace the polar aurora and set a circular orbit. At **Earthrise**, compare the overhead geometry with the Moon seen from Earth. Open **Explore the worlds** at Jupiter, select Saturn, and switch between radius, orbital distance and period.
8. At **Between stars**, change the sightline from the Webb nebula to Proxima b or TRAPPIST-1 e. Follow a star through its life cycle. At **Cosmic frontier**, switch between the Webb telescope field and the cosmic web, then compare lookback time and present-day distance.
9. Open **Field journal → By place** on a fresh visit. Choose **Cloud sea**, read **A sky in motion**, then select **Sample the clouds**. Drag the probe in the scene or use the slider to compare the mass in one cubic meter of air. At either end of the journey, return to sea level or continue into the other branch using the links beneath the final sounding.

10. Select **Turn sound on** in the header. Descend through the waterline to hear the high surf give way to reef crackles and then the quieter deep current. For the ascent, open **Experience settings** (sliders icon) and enable **Original space score**. On a later visit, your first tap or key press resumes listening.

[Phase 6 gallery, frame timings and both films with sound](docs/cinematography-review.md) · [Sound design and licensing](docs/sound-design.md).

[Discovery review and screenshots](docs/discovery-review.md) · [Science audit of the thirteen studies](docs/discovery-science-audit.md).

[Space journey screenshots and recording](docs/space-review.md) · [Ocean journey screenshots and recordings](docs/ocean-review.md) · [Previous three-environment review](docs/visual-review.md).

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
- [Ocean journey visual review](docs/ocean-review.md)
- [Surface, atmosphere and reef visual review](docs/visual-review.md)
- [Artwork and licenses](docs/artwork.md)
- [Visual and interaction standards](docs/visual-standards.md)
- [Scientific evidence and asset provenance](docs/science.md)
- [Development roadmap](docs/roadmap.md)
- [Contributor instructions](AGENTS.md)
