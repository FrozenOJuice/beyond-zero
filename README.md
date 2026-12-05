# Beyond Zero

The local development build opens at sea level. Dive past the reef, follow lanternfish into twilight, approach a whale fall on the abyssal plain, and descend between rock walls to Challenger Deep at 10,935 m. Scroll or hold the arrow keys to travel, move the pointer for a gentle glance, and drag to turn or look up. On a touchscreen, swipe vertically on the left to travel and drag on the right to look. Settings includes Ocean audio, Space audio, volume and Reduced motion. Still images provide a fallback if live graphics fail. The vertical navigator shows your current distance and four nearby areas. Select a stop for a quick flight along the route or open **All areas** to reach any destination. With Reduced motion enabled, selecting a stop moves you there immediately. Select the current distance to open the instrument and local field study. The book button opens the **Field journal** to browse studies and sources by place or revisit reading history. **Home** returns to the starting height. In viewing mode, the restore button and cursor disappear after a short pause. Move the pointer, tap the scene, or press **Tab** to reveal it again. **Escape** restores the interface directly. [Passage screenshots and recording](docs/connected-passage.md)

Rise through the cloud bank and past the ISS, skim cratered lunar ground, fly past Saturn’s rings and pull back from the Milky Way into the cosmic web. Select the distance reading to open the local instrument. [Ascent review and film](docs/connected-ascent.md)

## Current portfolio build

[Current screenshots and short films](docs/portfolio/final/README.md) · [Technical case study](docs/case-study.md) · [Refinement and acceptance report](docs/portfolio-refinement-2026-12-05.md)

![The ocean sunrise with the vertical navigator and reflected light across the swell](docs/portfolio/final/desktop-sunrise.jpg)

## Published v1.0.0 documentary

An interactive science documentary that starts at the ocean horizon. Descend **10,935 metres** to Challenger Deep or ascend through Earth orbit, the Moon and nearby stars to the cosmic frontier. Reverse direction anywhere. Each of the thirteen destinations has an independent field study, a source note and a place in the journal.

![Sea-level opening of Beyond Zero, with the sun reflected on the moving water](docs/screenshots/portfolio/sea-level.jpg)

[Explore Beyond Zero live](https://beyond-zero-lyart.vercel.app/) · [Watch the original release film](docs/recordings/portfolio-ocean-and-space.mp4) · [v1.0.0 deployment report](docs/release-v1.md)

| Challenger Deep                                                                               | Earthrise                                                                      |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| ![Survey light grazing the near trench floor](docs/screenshots/portfolio/challenger-deep.jpg) | ![Earth above a sunlit lunar crater](docs/screenshots/portfolio/earthrise.jpg) |

## Explore locally

Use Node 22.13+ on the 22.x line or Node 24+. From the checkout run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Scroll down to dive and up to rise. Drag to look around and hold the arrow keys or the on-screen chevrons for sustained travel. Select the depth reading for pressure, temperature, the survey light and the local field study. The camera holds position while you use a study. The eye control hides the interface. Press **Escape** or select the eye again to restore it.

## Exploring the published documentary

The following controls and media refer to v1.0.0 at the live URL above.

- At the **reef**, lower the spectrum probe and compare how much red, green and blue light survives the same water path. At **midnight**, switch on the observation lamp to see the animal around its glowing lure.
- At **Earthrise**, change the Sun–Earth–Moon geometry and inspect the illuminated disk. At the **cosmic frontier**, compare a galaxy’s lookback time with its present-day distance.
- Open **Field journal** to visit a place directly or revisit a study. **Journal & source** explains the evidence and artwork and returns you to the same sample.
- Sound starts muted. Enable listening in the header. The sliders button opens **Experience settings**, including low power, persistent introductions and the separate original space score. Reduced motion and the still renderer retain the science controls.

The cinematography review includes all thirteen destinations and both uninterrupted journeys. [Ocean contact sheet](docs/screenshots/cinematography/ocean-contact-sheet.png) · [Space contact sheet](docs/screenshots/cinematography/space-contact-sheet.png) · [Desktop and portrait gallery and full journey films](docs/cinematography-review.md)

The release portfolio also includes four desktop stills and a 33-second cut from the live site. [Release film and credits](docs/release-v1.md)

## Technology

React, strict TypeScript and Vite serve a static application. Tailwind CSS and custom styles provide the responsive instruments. A frame-integrated flight controller handles continuous and interruptible travel. Three.js, React Three Fiber and custom GLSL render connected water, atmosphere, terrain and planetary scenes. Zustand holds shared instrument and audio state. Web Audio synthesizes the stereo mix after a gesture. IndexedDB and Zod handle local journal records. Production requires no backend, account or API keys.

## Verification

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run check:release
npx playwright install chromium firefox webkit
npm run test:e2e
npm run test:acceptance
```

To run the archived documentary tests against the live release, set both `BZ_RELEASE_V1=1` and `BZ_ACCEPTANCE_ORIGIN=https://beyond-zero-lyart.vercel.app` for that command. With the variable unset the main regression suite serves the local production build on port 4173. The three-engine acceptance suite uses port 4187. To explore the production build manually, run `npm run preview`. Frame distributions and repeated-traversal measurements have a separate [profiling procedure](docs/performance.md).

## Release and provenance

Vercel’s Vite configuration builds `dist/`. The HTML, social image and favicon ship with the application. Hashed assets can be cached immutably. Named media uses a shorter cache lifetime. Vercel’s production project URL supplies the absolute social image at build time. To use a custom public origin, set `SITE_ORIGIN` to its HTTPS origin before building. Local builds use a relative image URL.

- [Architecture](docs/architecture.md) · [Visual standards](docs/visual-standards.md) · [Roadmap](docs/roadmap.md)
- [Science audit of all thirteen studies](docs/discovery-science-audit.md) · [Ocean references](docs/ocean-science.md) · [Space references](docs/space-science.md)
- [Image provenance and licenses](docs/artwork.md) · [Original sound design and rights](docs/sound-design.md) · [Accessibility and compatibility](docs/accessibility-review.md)
