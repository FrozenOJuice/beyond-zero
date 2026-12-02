# Architecture

## Travel coordinates

The Zustand store owns two dimensionless values. `target` accumulates user intent and `position` represents the current rendered position. A new command interrupts the previous GSAP tween and starts from the current position. Wheel and touch use small continuous deltas through ScrollTrigger Observer. Buttons and keys step to adjacent anchors. Modal dialogs suspend journey input and reduced motion settles the current target immediately.

The pure sampler in `src/journey/model.ts` finds the two enclosing anchors. Across each interval, scientific distance grows exponentially away from the endpoint nearer the surface. The normalized curve is `expm1(3t) / expm1(3)`. Endpoints reproduce the authored signed meters exactly. Measurements increase monotonically in the ascent direction. The same position always yields the same meter reading, regardless of travel direction.

The live optical sampler in `src/render/optics.ts` maps the same position to submersion, waterline height, cloud opacity, haze and reef approach. Movement commands can reverse while a transition is in progress. Independent ambient time drives wind, waves and swimming. The return trip retraces the camera path while the environment keeps moving.

## Rendering and resource ownership

The preloaded surface illustration provides the first frame. Entering a branch loads its destination image. Once decoded, the browser image supplies the GPU color texture. Each destination also has a small, registered depth guide loaded as linear data. Leaving the branch releases its textures, particles and fish resources. Late texture callbacks ignore disposed branches. A short ramp introduces a newly loaded destination into the optical composition.

The optical camera has two independent inputs. Journey position advances the camera through the cloud bank or reef approach. Time adds roll and heave at sea, ambient drift below and a damped pointer offset on mouse devices. Source-registered depth guides displace foreground coral and cloud shoulders more than the horizon. They encode relative depth for a small viewing range. The scientific meter reading comes exclusively from the journey model.

The surface shader intersects a view ray with a wave plane. A long gravity wave and several shorter traveling components change the slopes that reflect the dawn sky. The wind study modulates high-frequency chop and glints. During ascent the foreground wave field recedes and six samples along each camera ray integrate extinction and directional light through a bounded, drifting density field. The two horizon compositions change over behind the passing vapor. During immersion, a multi-scale moving boundary bends the view on either side of the meniscus, catches grazing light and reveals the distant reef through blue-green haze.

Below the surface, a depth-weighted caustic pattern lights the near substrate. A single instanced school has two group headings, time-lagged turns and individual tail phases. One point draw projects suspended particles at different distances through the water column. Quality controls instance counts independently of the camera position. The color pass reads sRGB art in linear space and converts its result once for display.

A high-density or small display starts at 1× resolution. A larger display can start at up to 1.35×. Recognized software rasterizers start at the lowest live tier. Journey tweens use elapsed time so a slow frame cannot indefinitely delay arrival. Drei samples five windows of at least 600 ms per quality decision, extending to nine windows at the lowest tier to absorb cold asset and shader startup. Sustained rates below 23 fps progressively lower the pixel ratio through 1×, 0.70× and 0.44×. The two lower tiers use 16 fish and 85 suspended particles instead of 32 and 200. A sustained rate below 13 fps at the lowest tier retires the GPU scene. WebGL context loss, OS reduced motion and manual low power also have DOM compositions. The spectrum lens, sounding diagram, wave comparison, signed readout and journal remain available. Reduced motion freezes the wave trace and removes travel interpolation.

Travel reshapes the cutoff of a synthesized noise bed and the amplitude of a slow swell. Sound starts with a user gesture. Closing the audio context releases its nodes.

## Adding content

1. Author a calibrated viewpoint in `src/environments/registry.ts` with a stable ID, independently chosen visual anchor, signed physical elevation, narration and a local plate. Keep the anchors sorted and preserve the zero origin. The current three-scene optical sequence is authored specifically for these views. A future chapter needs its own camera path, optical treatment and transition review.
2. The journey map takes only its selectable stops from the environment registry. It gives each side of sea level half the rail, spaces its registered stops by rank and interpolates the position marker between adjacent stops. Additional stops extend the scrollable rail.
3. Append discoveries independently to `src/discovery/catalog.ts`. Provide a stable ID, environment ID, observation and primary-source link. Related notes appear in the note panel. The `fading-light` ID remains readable for journals created during Phase 1.
4. An interactive study adds a model to `src/discovery/studies.ts`, an environment association, an in-scene control and the corresponding visual response. `observation.ts` holds the active study and probe value for the current visit. Entering a study pauses travel input while leaving the environmental render loop active. Replaying from a journal entry navigates back to its environment.
5. Record measurements and sources in the science guide, and add art provenance and licenses to the artwork register. Exercise both directions and both rendering modes before publishing a new sequence.

## Persistence

The native `beyond-zero-journal` IndexedDB database stores versioned records keyed by discovery ID. A tab-local pending ID protects against reloading between a discovery gesture and the asynchronous database commit. Startup replays those receipts, and successful upserts clear them. The saved indicator waits for transaction completion. Zod validates records on read. Malformed entries are skipped. Separate records allow multiple tabs to save different notes without replacing one another's journal. If storage fails, discoveries remain available in memory for that visit. Travel position starts at zero on every load.

## Code boundaries

| Directory          | Responsibility                                                   |
| ------------------ | ---------------------------------------------------------------- |
| `src/journey`      | Sampling, limits, input and cancellable movement                 |
| `src/environments` | Ordered authored scene definitions                               |
| `src/render`       | Plate lifecycle, GPU scene, camera, lighting and quality         |
| `src/discovery`    | Editorial content and browser-local journal                      |
| `src/audio`        | Gesture-initiated ambient sound                                  |
| `src/interface`    | Readouts, vertical map, navigation, icons and accessible dialogs |
| `tests/e2e`        | Browser-level checks against the production build                |
