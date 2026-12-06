# Beyond Zero

From the sediment floor of Challenger Deep to the cosmic web, Beyond Zero is an interactive science documentary you can travel through in either direction. Start at sea level. Dive through the moving waterline and past a whale fall, or climb through the clouds, fly by the International Space Station, and watch the Milky Way recede.

**[Launch the live demo](https://beyond-zero-journey.vercel.app/)** · [Watch the waterline crossing](docs/portfolio/final/sunrise-to-reef.mp4) · [Read the technical case study](docs/case-study.md)

![A wave cuts across the view, with sunrise above the waterline and a school of fish below it](docs/portfolio/final/desktop-waterline.jpg)

## The journey

| Through the ocean                                                                                                                    | Beyond Earth                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| ![The reconstructed whale skeleton and its succession study on the abyssal plain](docs/portfolio/final/desktop-whale-fall-study.jpg) | ![The International Space Station above Earth's curved horizon](docs/portfolio/final/desktop-iss.jpg)         |
| [Watch the whale-fall study](docs/portfolio/final/whale-fall-succession.mp4)                                                         | [Watch the ISS flyby](docs/portfolio/final/iss-flyby.mp4)                                                     |
| ![Survey light reaches the sediment and rock walls of Challenger Deep](docs/portfolio/final/desktop-challenger-deep.jpg)             | ![Points of light trace the filaments of a reconstructed cosmic web](docs/portfolio/final/desktop-cosmic.jpg) |
| [Watch the Challenger Deep arrival](docs/portfolio/final/challenger-deep-arrival.mp4)                                                | [Watch the cosmic pullback](docs/portfolio/final/cosmic-pullback.mp4)                                         |

[Full gallery and recordings](docs/portfolio/final/README.md) · [Desktop contact sheet](docs/portfolio/final/desktop-contact-sheet.jpg) · [Mobile contact sheet](docs/portfolio/final/mobile-contact-sheet.jpg)

**13 environments** share one continuous, reversible route. From open water, descend through the sunlit reef, twilight zone, midnight zone, abyssal plain, and Challenger Deep. Ascend through the lower and upper atmosphere, Earth orbit, the lunar passage, the solar system, interstellar space, and the cosmic frontier.

- **13 interactive field studies.** Compare how wavelengths fade underwater, change the stage of a reconstructed whale fall, or distinguish a galaxy's lookback time from its present-day distance. [Study models and sources](docs/discovery-science-audit.md)
- **Field journal.** Browse every study and its sources by environment, revisit a study in place, and keep a local reading history.
- **Optional sound.** The synthesized ocean and cloud ambience gives way to silence in the upper atmosphere. An original score is available from Earth orbit onward. Both tracks start muted. [Sound design and rights](docs/sound-design.md)

## How it works

- **Independent scales and reversible travel.** One signed travel coordinate drives the camera forward or backward. The ocean and sky use separate optical scales, while the instruments sample scientific measurements with explicit reference points. Astronomical geometry is positioned relative to the camera before it reaches WebGL. Scroll or thrust can interrupt a guided flight.
- **A continuous waterline.** A custom GLSL shader samples the submerged scene from a render target and refracts it along the moving wave surface. Fresnel reflection and distance-dependent colour attenuation shape the crossing.
- **Streamed terrain and bounded GPU resources.** A Web Worker generates nearby bathymetry tiles and the renderer disposes of buffers outside the active window. Reef geometry releases its GPU buffers off the shelf, while a small reusable texture and material programs stay warm for re-entry. The space renderer loads on approach and disposes of its resources on return.

[Architecture](docs/architecture.md#connected-passage) · [Rendering and precision in the ascent](docs/connected-ascent.md)

**Stack:** React, strict TypeScript, Vite and Tailwind CSS. Three.js, React Three Fiber, WebGL 2 and GLSL handle rendering. Zustand, IndexedDB and Zod support state and journal persistence. Web Audio handles the mix. Vitest and Playwright cover verification. The site runs on Vercel as a static build with no backend or account.

## Verification and performance

The refined production build passed **62 unit tests**, **32 Chromium desktop and touch checks**, and **48 acceptance checks across Chromium, Firefox and WebKit**. Build, type checking, lint, formatting, and production artifact checks also passed. [Verification log](docs/portfolio/final/verification.txt)

A local production profile on an **Apple M1** used Chromium with ANGLE Metal, a 1440 × 900 viewport at DPR 2, and an adaptive 1624 × 1015 WebGL buffer. During continuous keyboard travel, all four journey legs averaged **60 browser frame callbacks per second**, with a **16.8 ms p99** interval. The longest sampled interval was **16.8 ms** from Challenger Deep to the waterline and **133.4 ms** on the outward space leg. These are loopback browser timings. Phone and tablet acceptance used emulation. Physical-device performance and spoken screen-reader testing remain outstanding. [Full frame profile](docs/portfolio/final/frame-profile.txt) · [Performance investigation and acceptance](docs/portfolio-refinement-2026-12-05.md)

## Explore

| Action         | Controls                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------- |
| Travel         | Scroll, hold **↑ / ↓**, use the on-screen chevrons, or swipe vertically on the left of the scene. |
| Look around    | Drag, use **← / →** to turn, or drag on the right of the scene on touchscreens.                   |
| Visit an area  | Select a nearby stop or open **All areas**. Press **Home** to return to sea level.                |
| Open a study   | Select the current distance reading. Use the book button for the field journal.                   |
| Clear the view | Select the eye. Press **Escape** to restore the interface.                                        |

Reduced motion is available in Settings. When WebGL fails, still imagery preserves access to navigation, the instruments, and the journal. [Current accessibility and fallback audit](docs/final-audit.md)

## Run locally

Use Node.js 22.13 or newer on the 22.x line, or Node.js 24 or newer. From the repository root:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. For a production preview, run `npm run build` and then `npm run preview`.

### Run the checks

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

The browser suites start their own production previews on ports 4173 and 4187. [Repeat the performance profile](docs/portfolio-refinement-2026-12-05.md#full-route-performance)

## Science, credits, and archive

- **Science.** Scene geometry is compressed and authored. Study readouts distinguish observed data from models and artistic reconstructions. The Challenger Deep instrument uses the surveyed depth estimate of 10,935 m below mean sea level. [NOAA survey](https://repository.library.noaa.gov/view/noaa/33477) · [Ocean references](docs/ocean-science.md) · [Space references](docs/space-science.md)
- **Provenance.** Image and texture credits, licenses, and audio rights are documented alongside the source revision used for the captures. [Artwork](docs/artwork.md) · [Space assets](docs/deep-space-art.md) · [Capture source record](docs/portfolio/final/source-revision.txt)
- **Archive.** The v1.0.0 deployment report covers the earlier documentary. The live demo and gallery above show the connected journey. [Historical v1.0.0 report](docs/release-v1.md)
