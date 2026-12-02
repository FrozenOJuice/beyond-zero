# Architecture

## Travel coordinates

The Zustand store owns two dimensionless values. `target` accumulates user intent and `position` represents the current rendered position. A new command interrupts the previous GSAP tween and starts from the current position. Wheel and touch use small continuous deltas through ScrollTrigger Observer. Buttons and keys step to adjacent anchors. Modal dialogs suspend journey input and reduced motion settles the current target immediately.

The pure sampler in `src/journey/model.ts` finds the two enclosing anchors. Across each interval, scientific distance grows exponentially away from the endpoint nearer the surface. The normalized curve is `expm1(3t) / expm1(3)`. Endpoints reproduce the authored signed meters exactly. Measurements increase monotonically in the ascent direction. The same position always yields the same meter reading, regardless of travel direction.

A separate smoothstep weight drives the image blend, camera height and light color. The nearer visual anchor supplies the chapter title. It identifies the scene being illustrated. The instrument shows the current elevation. The profile uses the same scientific sampler for its line and cursor, with each branch scaled to fit its available chart height.

## Rendering and resource ownership

The surface plate is preloaded and immediately available as a CSS background. At an exact anchor the backdrop mounts one plate. Between anchors it mounts the two participating images and blends the upper over the lower. Loaded image IDs determine when a layer is ready. Departing plates unmount and the browser manages its HTTP and decoded-image caches.

A lazy React Three Fiber layer adds GLSL-lit particles over the photographic plates. The camera rig and shader lighting consume each environment's authored camera height and linear RGB color. R3F owns geometry and material disposal. High quality enables a small vignette pass and up to 1.5× pixel density. On smaller or high-density displays the initial budget uses 64 particles, fixed 1× density and direct rendering. Sustained slow frames lower the budget, then retire the effects layer. Explicit low power, reduced motion and WebGL failure leave the illustrated journey usable. The renderer chunk is loaded separately from the initial interface.

Each user-enabled audio session owns one Web Audio context. Travel changes the low-pass cutoff of synthesized ambience. Toggling sound off closes the context. Unmounting releases its subscription and audio resources.

## Adding content

1. Add an optimized local plate to `public/media/`. Insert an environment in ascending anchor order in `src/environments/registry.ts`. Give it a stable ID, unique display number, measured elevation, independently chosen visual anchor, title, description, camera height and lighting. Preserve the zero anchor and order both scales monotonically.
2. To add a discovery, append an entry to `src/discovery/catalog.ts`. Supply its own stable ID, an environment ID, a short observation and a primary-source link. An environment may have zero or multiple notes. The scene button opens the first note and the panel can open its siblings.
3. Record the source, precision and visual provenance in the science guide. Check both approaches to the new scene, mid-transition reversal and reduced motion. Update the corresponding anchor expectations when extending the supported range.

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
