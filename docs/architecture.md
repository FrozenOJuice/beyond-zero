# Architecture

## Travel coordinates

The Zustand store owns two dimensionless values. `target` accumulates user intent and `position` represents the current rendered position. A new command interrupts the previous GSAP tween and starts from the current position. Wheel and touch use small continuous deltas through ScrollTrigger Observer. Buttons and keys step to adjacent anchors. Modal dialogs suspend journey input and reduced motion settles the current target immediately.

The pure sampler in `src/journey/model.ts` finds the two enclosing anchors. Across each interval, scientific distance grows exponentially away from the endpoint nearer the surface. The normalized curve is `expm1(3t) / expm1(3)`. Endpoints reproduce the authored signed meters exactly. Measurements increase monotonically in the ascent direction. The same position always yields the same meter reading, regardless of travel direction.

The live optical sampler in `src/render/optics.ts` maps the same position to submersion, waterline height, cloud opacity, haze and reef approach. Movement commands can reverse while a transition is in progress. Independent ambient time drives wind, waves and swimming. The return trip retraces the camera path while the environment keeps moving.

## Rendering and resource ownership

The preloaded surface illustration provides the initial frame. Entering a branch mounts its image. Once loaded, the same HTML image becomes the GPU texture source. The renderer holds the surface texture and at most one destination texture. Replacing or leaving a destination disposes its texture. The reef fish texture and instanced geometry live only on the underwater branch. A short load-in weight absorbs late image arrivals.

The live scene is a layered image-based renderer. A full-screen shader uses the illustration as material and lighting detail. The surface routine projects a view ray onto a water plane, samples four traveling deep-water waves, uses their analytic slopes for displacement and Fresnel reflection, and adds broken directional highlights. Cloud drift varies by image depth. During ascent the solar positions are registered across the two compositions, foreground clouds move through a greater angle and forward haze builds and clears. During descent a refracted, undulating waterline crosses the lens before the reef comes fully into view.

Below water the shader uses the sampler's unrounded depth for differential color transmission. Surface ripples concentrate light into moving shafts and near-reef caustics. Particles occupy two drifting layers. An instanced school adds coordinated turns, individual tail beats and variation in body size. The GPU shaders sample sRGB art in linear space and convert the result for display.

High-density and small displays start at a 1× render budget. Larger screens can reach 1.35×. Sustained low frame rates lower resolution to 0.72× and reduce the school from 32 to 16 fish. Further declines retire live effects. OS reduced motion, manual low power and WebGL failure use the HTML plate composition. Reduced motion settles navigation immediately. The DOM interface and journal remain usable in all modes.

Travel reshapes the cutoff of a synthesized noise bed and the amplitude of a slow swell. Sound starts with a user gesture. Closing the audio context releases its nodes.

## Adding content

1. Author a calibrated viewpoint in `src/environments/registry.ts` with a stable ID, display number, independently chosen visual anchor, signed physical elevation, narration and a local plate. Keep the anchors sorted and preserve the zero origin. The current three-scene optical sequence is authored specifically for these views. A future chapter needs its own camera path, optical treatment and transition review.
2. Append discoveries independently to `src/discovery/catalog.ts`. Provide a stable ID, environment ID, observation and primary-source link. Related notes appear in the note panel. The `fading-light` ID remains readable for journals created during Phase 1.
3. Record measurements and sources in the science guide, and add art provenance and licenses to the artwork register. Exercise both directions and both rendering modes before publishing a new sequence.

## Persistence

The native `beyond-zero-journal` IndexedDB database stores versioned records keyed by discovery ID. Writes use idempotent upserts, and Zod validates records on read. Malformed entries are skipped. Separate records allow multiple tabs to save different notes without replacing one another's journal. If storage fails, discoveries remain available in memory for that visit. Travel position starts at zero on every load.

## Code boundaries

| Directory          | Responsibility                                           |
| ------------------ | -------------------------------------------------------- |
| `src/journey`      | Sampling, limits, input and cancellable movement         |
| `src/environments` | Ordered authored scene definitions                       |
| `src/render`       | Plate lifecycle, GPU scene, camera, lighting and quality |
| `src/discovery`    | Editorial content and browser-local journal              |
| `src/audio`        | Gesture-initiated ambient sound                          |
| `src/interface`    | Readouts, profile, ruler, icons and accessible dialogs   |
| `tests/e2e`        | Browser-level checks against the production build        |
