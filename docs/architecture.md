# Architecture

## Travel coordinates

The Zustand store owns two dimensionless values. `target` accumulates user intent and `position` represents the current rendered position. A new command interrupts the previous GSAP tween and starts from the current position. Wheel and touch use small continuous deltas through GSAP Observer. Buttons and keys step to adjacent anchors. Modal dialogs suspend journey input and reduced motion settles the current target immediately.

The pure sampler in `src/journey/model.ts` finds the two enclosing anchors. Across the ocean and up to the marine cloud deck, scientific distance grows exponentially away from the endpoint nearer the surface. The normalized curve is `expm1(3t) / expm1(3)`. Endpoints reproduce the authored signed meters exactly. Measurements increase monotonically in the ascent direction. The same position always yields the same reading and reference frame in either direction. Above the marine cloud deck, the space scale below supplies the appropriate distance.

The live optical sampler in `src/render/optics.ts` maps the same position to submersion, waterline height, cloud opacity, haze and reef approach. Movement commands can reverse while a transition is in progress. Independent ambient time drives wind, waves and swimming. The return trip retraces the camera path while the environment keeps moving.

## Rendering and resource ownership

The HTML shell paints the preloaded sea-level illustration before React starts. A reduced-motion visit can use the static compositions without importing the graphics runtime. Entering a branch loads its destination image. Once decoded, the browser image supplies the GPU color texture. Each destination also has a small, registered depth guide loaded as linear data. Leaving the branch releases its textures, particles and fish resources. Late texture callbacks ignore disposed branches. A short ramp introduces a newly loaded destination into the optical composition. Surface and windowed image requests retry once after failure and can retry on browser reconnection. Unmounting releases their retry timers and listeners.

The optical camera has two independent inputs. Journey position advances the camera through the cloud bank or reef approach. Time adds roll and heave at sea, ambient drift below and a damped pointer offset on mouse devices. Source-registered depth guides displace foreground coral and cloud shoulders more than the horizon. They encode relative depth for a small viewing range. The scientific meter reading comes exclusively from the journey model.

The surface shader intersects a view ray with a wave plane. A long gravity wave and several shorter traveling components change the slopes that reflect the dawn sky. The wind study modulates high-frequency chop and glints. During ascent the foreground wave field recedes and six samples along each camera ray integrate extinction and directional light through a bounded, drifting density field. The two horizon compositions change over behind the passing vapor. During immersion, a multi-scale moving boundary bends the view on either side of the meniscus, catches grazing light and reveals the distant reef through blue-green haze.

Below the surface, a depth-weighted caustic pattern lights the near substrate. A single instanced school has two group headings, time-lagged turns and individual tail phases. One point draw projects suspended particles at different distances through the water column. Quality controls instance counts independently of the camera position. The color pass reads sRGB art in linear space and converts its result once for display.

A high-density or small display starts at 1× resolution. A larger display can start at up to 1.35×. Recognized software rasterizers start at the lowest live tier. Journey tweens use elapsed time so a slow frame cannot indefinitely delay arrival. Drei samples five windows of at least 600 ms per quality decision, extending to nine windows at the lowest tier to absorb cold asset and shader startup. Sustained rates below 23 fps progressively lower the pixel ratio through 1×, 0.70× and 0.44×. The two lower tiers use 16 fish and 85 suspended particles instead of 32 and 200. A sustained rate below 13 fps at the lowest tier retires the GPU scene. WebGL context loss, OS reduced motion and manual low power also have DOM compositions. The spectrum lens, sounding diagram, wave comparison, signed readout and journal remain available. Reduced motion freezes the wave trace and removes travel interpolation.

## Sound and camera timing

Travel position drives the environmental mix and score independently of the frame rate. The audio hook subscribes to position changes and slews the gain, filters and envelopes of a fixed Web Audio graph. Muting disconnects the graph, stops its sources and closes its context. A hidden document suspends playback. The master switch and separate score choice are stored locally under `beyond-zero:audio`. Both default to off. Restoring an enabled preference waits for a trusted pointer or keyboard gesture before allocating audio. [Mix and rights](sound-design.md)

Adjacent travel has a longer settling time on the final descent and the galactic pullback. Wheel and touch retain their short interruptible response. Terrain-dependent opacity and a moving light separate the whale fall from the incoming escarpment. An empty stretch of star field separates the outgoing Jupiter from the approaching Saturn. The galaxy disk, clusters and web still use bounded local coordinates and the existing point budget.

## Below the reef

The same journey coordinate continues from −1 at the reef to −5 at the trench floor. The ecology labels change at physical zone boundaries. Direct navigation scales duration with visual distance and accepts a new destination during the trip.

The deep-water renderer uses the existing WebGL context. It retains the reef optics until the reef recedes, then releases that material, relief texture and fish school. The decoded plate window reaches about one visual interval on either side of the camera. Only stations within 0.96 of the camera upload a color texture, bounding deep station geometry to two layers at a time. Adjacent layers share a suspended-particle field. A four-sample water-volume pass changes from diffuse blue water to darkness and then a sediment-filled pool of survey light. Subject masks and floor perspective displace close anatomy and terrain independently from distant water. Eye motion and survey composition are illustrative.

The migration study moves transparent fish at different apparent distances. The lamp controls a localized midnight exposure while leaving the anglerfish lure luminous. An abyssal stage change loads its requested image and blends registered exposures, disposing the outgoing GPU texture after the blend. Removing an image from the window releases its application reference and callback. The browser manages its HTTP cache. All four experiments remain legible with still imagery, including static signal states, a trace of the migrating cohort and a pressure probe drawn to vertical scale.

## Above the cloud deck

The space branch extends optical travel from +1 to +7. `spaceScale` uses double-precision logarithmic interpolation between physical landmarks. It rebases the datum from mean sea level to Earth’s center during lunar transfer, then switches to a simplified outward heliocentric route. Beyond Carina, the instrument reports present-day survey scale from our neighborhood. Each switch is named in the instrument and expanded map. The independent sliders for orbital altitude, phases and redshift leave the camera reading at its station.

Space textures and geometry share the existing WebGL context. Camera uniforms use only station-relative offsets, optical dimensions and small normalized positions. A neighboring image window owns loaded plates. The ray-traced globe pass samples the selected equirectangular map, handles the illumination and occlusion of Saturn’s ring plane, and disposes of outgoing textures. The orbiting satellite has separate geometry from the illustrated station. Seeded spiral, cluster and filament point buffers mount for their individual passages. Point counts and render resolution drop at the lower quality tiers.

Reduced motion and low power keep interactive DOM figures and globe portraits. Still versions of the large-scale structure project the same seeded population offscreen. Lost contexts switch to the same fallback. Atmosphere audio gain and its modulation fall to zero before the orbital segment. [Science models](space-science.md) · [Capture review](space-review.md)

## Adding content

1. Author a calibrated viewpoint in `src/environments/registry.ts` with a stable ID, independently chosen visual anchor, signed physical elevation, narration and a local plate. Keep the anchors sorted and preserve the zero origin. The surface, cloud and reef optics share the original landscape material. Each deep stop has its own source-space focal point and relief treatment. Review the retained media window and both approaches when extending the route.
2. The journey map takes only its selectable stops from the environment registry. It scrolls to the current destination. The toolbar opens one full transect on all layouts. The current marker interpolates between stations. Each destination has a focusable travel button and a separately described measurement.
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
| `src/audio`        | Environmental mix, optional score and listening preferences      |
| `src/interface`    | Readouts, vertical map, navigation, icons and accessible dialogs |
| `tests/e2e`        | Browser-level checks against the production build                |

## Discovery reading and replay

The journal indexes the discovery catalog by environment. Opening a note or study records its existing identifier through the same IndexedDB and pending-receipt path. Reading history filters the catalog to known entries, while the place index exposes every environment from a new session. Browsing a place changes the journal selection. Only visiting a scene or opening its study changes the journey target.

The evidence captions in `src/discovery/evidence.ts` are keyed by study ID. The note combines the observation, assumptions, imagery provenance and linked sources. Opening a source note leaves the active instrument mounted. Returning to that instrument retains its settings. Starting the study again after closing it uses its documented initial sample. Both the in-scene and instrument controls write to the existing observation store.
