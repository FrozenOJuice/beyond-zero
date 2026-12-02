# Phase 2 visual review

These captures use the production build, live WebGL rendering and standard motion. The desktop viewport is 1440 × 900. The portrait viewport is 412 × 839 in Chromium with Pixel 7 touch emulation. Each JPEG is stored at its viewport's CSS resolution.

| View                       | Desktop                                               | Mobile                                               |
| -------------------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| Sunrise at sea level       | [Open sunrise](screenshots/desktop-surface.jpg)       | [Open sunrise](screenshots/mobile-surface.jpg)       |
| Ascent through marine haze | [Open ascent](screenshots/desktop-ascent.jpg)         | [Open ascent](screenshots/mobile-ascent.jpg)         |
| Cloud deck at +3,000 m     | [Open cloud deck](screenshots/desktop-atmosphere.jpg) | [Open cloud deck](screenshots/mobile-atmosphere.jpg) |
| Crossing the waterline     | [Open crossing](screenshots/desktop-waterline.jpg)    | [Open crossing](screenshots/mobile-waterline.jpg)    |
| Sunlit reef at −12 m       | [Open reef](screenshots/desktop-reef.jpg)             | [Open reef](screenshots/mobile-reef.jpg)             |

![Desktop waterline crossing with the sunrise above and reef below](screenshots/desktop-waterline.jpg)

## Review findings

The first pass revealed a nearly black canvas over valid fallback imagery. Binding the live textures and time uniforms directly to the Three.js materials restored the rendered frames. The browser suite now samples the live GPU drawing buffer independently of the fallback art and checks spatial detail and chapter color.

The next pass showed a broad soft glint across the sea and competing highlights in the cloud transition. The final surface uses local wave crests to break the reflection. During ascent, the sun moves along a shared path across both images and a lighter fog allows cloud structure to remain visible. Shaft intensity falls away from the underwater light source. The mobile crop favors the sun path at sea level, the cloud tower aloft and branching coral underwater.

Narration changes to “Marine air” and “The waterline” within the two crossings. The altitude instrument keeps its measured position throughout.

## Reviewing movement locally

Start the app using the [local review instructions](../README.md#local-review). From zero, scroll partway in each direction, stop and reverse. Watch the highlight move while the ocean horizon stays level. Pause halfway through immersion to see refraction at the waterline. At the reef, watch the school turn and the projected light move over the coral. Use **Home** to return to the opening view.

Open the same route with OS reduced motion or low power enabled to inspect the still composition. Desktop and mobile screenshots verify framing. Physical-device GPU performance and mobile Safari behavior remain release checks.
