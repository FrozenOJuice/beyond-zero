# Ocean journey visual review

Reviewed the production build on December 2, 2026. The descent starts at sunrise, crosses the reef and follows four deeper habitats to the Challenger Deep sounding.

## Recordings

- [Complete desktop descent · 26 seconds](recordings/ocean-descent.mp4). Follow the changing waterline and light field, compare the midnight lamp exposures and watch the final approach across the trench floor.
- [Portrait descent and all four studies · 34 seconds](recordings/ocean-studies-mobile.mp4). Follow the school through dusk, reveal a biological signal, revisit the whale fall and sound the trench.

## Browser captures

| View                               | Desktop · 1440 × 900                                    | Portrait · 412 × 839                                    |
| ---------------------------------- | ------------------------------------------------------- | ------------------------------------------------------- |
| Sea level                          | [Desktop](screenshots/ocean/desktop-surface.jpg)        | [Portrait](screenshots/ocean/mobile-surface.jpg)        |
| Sunlit reef                        | [Desktop](screenshots/ocean/desktop-reef.jpg)           | [Portrait](screenshots/ocean/mobile-reef.jpg)           |
| Twilight zone                      | [Desktop](screenshots/ocean/desktop-twilight.jpg)       | [Portrait](screenshots/ocean/mobile-twilight.jpg)       |
| Daily migration at dusk            | [Desktop](screenshots/ocean/desktop-twilight-study.jpg) | [Portrait](screenshots/ocean/mobile-twilight-study.jpg) |
| Midnight zone in ambient light     | [Desktop](screenshots/ocean/desktop-midnight.jpg)       | [Portrait](screenshots/ocean/mobile-midnight.jpg)       |
| Midnight observation lamp          | [Desktop](screenshots/ocean/desktop-midnight-lamp.jpg)  | [Portrait](screenshots/ocean/mobile-midnight-lamp.jpg)  |
| Living-light study                 | [Desktop](screenshots/ocean/desktop-midnight-study.jpg) | [Portrait](screenshots/ocean/mobile-midnight-study.jpg) |
| Abyssal whale fall                 | [Desktop](screenshots/ocean/desktop-abyss.jpg)          | [Portrait](screenshots/ocean/mobile-abyss.jpg)          |
| First months at the fall           | [Desktop](screenshots/ocean/desktop-fall-early.jpg)     | [Portrait](screenshots/ocean/mobile-fall-early.jpg)     |
| Enriched sediment                  | [Desktop](screenshots/ocean/desktop-fall-enriched.jpg)  | [Portrait](screenshots/ocean/mobile-fall-enriched.jpg)  |
| Late skeleton and succession study | [Desktop](screenshots/ocean/desktop-abyss-study.jpg)    | [Portrait](screenshots/ocean/mobile-abyss-study.jpg)    |
| Challenger Deep                    | [Desktop](screenshots/ocean/desktop-hadal.jpg)          | [Portrait](screenshots/ocean/mobile-hadal.jpg)          |
| Pressure probe and Everest         | [Desktop](screenshots/ocean/desktop-hadal-study.jpg)    | [Portrait](screenshots/ocean/mobile-hadal-study.jpg)    |
| Journey map at the floor           | [Desktop](screenshots/ocean/desktop-map.jpg)            | [Portrait](screenshots/ocean/mobile-map.jpg)            |

## Findings and revisions

The first live-canvas review exposed a shader compilation failure. The fallback illustration could still be visible in a browser with a failed draw. Correcting the GLSL identifier and checking contrast in the actual drawing buffer made this failure testable at each station.

At dusk, the lanternfish now rise together out of the 600 m camera view while the jelly remains in place. The chart retains the school's depth after it leaves the frame. On the next leg, blue daylight disappears before the midnight station. The optional lamp reveals the anglerfish's anatomy while the lure remains visible with the lamp off.

The approach to the plain brings the skull and ribs into survey light. Changing between the three exposures keeps the skull in register so the change in tissue and sediment remains legible in portrait. Open-water and trench-approach captions distinguish time in transit from arrival at a study subject. At the final stop the toolbar holds the maximum sounding, and the introduction gives the survey uncertainty.

Both capture passes used Chromium with Metal on an Apple M1. Each screenshot was taken with one live WebGL canvas after fonts and the destination loaded. The final capture pass reported no browser or resource errors. Short settled-view samples on desktop and emulated Pixel 7 had median animation-frame intervals of about 16.7 ms and 95th-percentile intervals of 16.7–16.8 ms. Those measurements describe frame scheduling on the capture machine. Physical phone thermals, Safari and sustained GPU performance still require device testing.

## Reproduce the review

1. Follow the [local setup and verification instructions](../README.md). Use **Descend** at each stop. Reverse with **Ascend** or the up arrow, including partway through a passage.
2. In twilight, advance the clock through sunset. In midnight, turn on the observation light and trigger each signal. At the abyss, compare all three exposures. At the floor, move the pressure probe and compare the indicated vertical interval with Everest.
3. Open the journal and replay a study. Repeat with the system reduced-motion preference or the low-power preference, then try the portrait map and unobstructed view. The production browser suite also exercises forced WebGL context loss at the floor.

The [scientific references](ocean-science.md) identify survey measurements, organism records and illustrative assumptions. The [artwork register](artwork.md) documents the reconstructed images and their provenance.
