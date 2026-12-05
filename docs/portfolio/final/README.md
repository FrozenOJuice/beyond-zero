# Beyond Zero portfolio collection

Captured from the refined local production build on December 5, 2026. Source branch `main`, base revision `a76c8b98dc1306ea741064e8ca387024ffc754f8`, plus the refinements fingerprinted in the [source record](source-revision.txt). [Preview locally](http://127.0.0.1:4200/) · [Refinement and acceptance report](../../portfolio-refinement-2026-12-05.md) · [Technical case study](../../case-study.md)

## Transition and interaction films

The five clips are 1280 × 800 H.264 MP4s at 30 frames per second, with audio muted. Each records the local renderer during live navigation or study input.

| Clip                                                      | What it demonstrates                                                               |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [Sunrise to reef](sunrise-to-reef.mp4)                    | A continuous dive from the lit swell through the refracting surface into the reef. |
| [ISS flyby](iss-flyby.mp4)                                | The guided approach to the rendered station over the sharpened Earth limb.         |
| [Cosmic pullback](cosmic-pullback.mp4)                    | The Milky Way outskirts recede into larger structures and the final survey scale.  |
| [Whale-fall succession](whale-fall-succession.mp4)        | The same reconstructed fall changes through three study stages.                    |
| [Arrival at Challenger Deep](challenger-deep-arrival.mp4) | The final trench approach and opening of the pressure comparison.                  |

## Stills

The 1440 × 900 desktop and 390 × 844 portrait captures use the live WebGL renderer. Reduced motion holds each still in position. The portrait environment is emulated on the desktop Mac.

[Desktop contact sheet](desktop-contact-sheet.jpg) · [Mobile contact sheet](mobile-contact-sheet.jpg)

| Subject             | Desktop                                 | Mobile                                |
| ------------------- | --------------------------------------- | ------------------------------------- |
| Sunrise             | [Desktop](desktop-sunrise.jpg)          | [Mobile](mobile-sunrise.jpg)          |
| Waterline           | [Desktop](desktop-waterline.jpg)        | [Mobile](mobile-waterline.jpg)        |
| Reef                | [Desktop](desktop-reef.jpg)             | [Mobile](mobile-reef.jpg)             |
| ISS against Earth   | [Desktop](desktop-iss.jpg)              | [Mobile](mobile-iss.jpg)              |
| Orbital map         | [Desktop](desktop-orbit.jpg)            | [Mobile](mobile-orbit.jpg)            |
| Lunar relief        | [Desktop](desktop-moon.jpg)             | [Mobile](mobile-moon.jpg)             |
| Between stars       | [Desktop](desktop-interstellar.jpg)     | [Mobile](mobile-interstellar.jpg)     |
| Milky Way outskirts | [Desktop](desktop-milky-way.jpg)        | [Mobile](mobile-milky-way.jpg)        |
| Cosmic frontier     | [Desktop](desktop-cosmic.jpg)           | [Mobile](mobile-cosmic.jpg)           |
| Whale fall          | [Desktop](desktop-whale-fall.jpg)       | [Mobile](mobile-whale-fall.jpg)       |
| Whale-fall study    | [Desktop](desktop-whale-fall-study.jpg) | [Mobile](mobile-whale-fall-study.jpg) |
| Challenger Deep     | [Desktop](desktop-challenger-deep.jpg)  | [Mobile](mobile-challenger-deep.jpg)  |

## Technical and scientific notes

- The same reversible camera passes from individually moving swells and refracted reef geometry to worker-streamed deep terrain and camera-relative astronomical geometry. Optical positions are separate from the instrument references and sample inputs. [Architecture](../../architecture.md)
- The illustrated ISS encounter shows a representative 420 km station stop. The orbital study applies a circular-orbit approximation. Orbital land detail uses a licensed global map and georeferenced NASA Blue Marble luminance detail. [NASA ISS reference](https://www.nasa.gov/reference/international-space-station/) · [Astronomy and measurement models](../../space-science.md) · [Artwork credits](../../deep-space-art.md)
- The study assembles ecological succession from observations at documented whale falls. The carcass in the scene is an authored reconstruction. The Challenger Deep instrument distinguishes the surveyed depth from the pressure model and the Everest comparison. [Observed abyssal whale fall](https://pmc.ncbi.nlm.nih.gov/articles/PMC4764926/) · [NOAA Challenger Deep survey](https://repository.library.noaa.gov/view/noaa/33477) · [Ocean study notes](../../ocean-science.md)
- The cosmic web is seeded procedural geometry that illustrates an observational scale. The study computes lookback time and present distance separately under documented assumptions. [Cosmological distance conventions](https://arxiv.org/abs/astro-ph/9905116) · [Study references](../../discovery-science-audit.md)

## Evidence records

- All 70 files served by the local production preview matched the build checksums.
- [Exact runtime inputs](runtime-inputs.sha256) · [Produced files](production-assets.sha256)
- [Continuous journey frame intervals and resource counts](frame-profile.txt)
- [Targeted baseline and refined ocean-return diagnostics](../../portfolio-refinement-2026-12-05.md#investigating-the-long-frame)
- [Local verification log](verification.txt)

To restart the preview from this checkout, run `npm ci`, `npm run build`, then `npm run preview -- --host 127.0.0.1 --port 4200 --strictPort`.
