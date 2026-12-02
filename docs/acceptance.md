# Production acceptance

**GO for production deployment following owner approval.** Both complete journeys, all thirteen studies, the still presentation and the recovery paths passed on the release build. The remaining visual performance risk is a perceptible hitch during rapid desktop traversal. Physical-device, spoken screen-reader and final-domain checks remain open. This report records the pre-deployment review. The [v1.0.0 deployment report](release-v1.md) records the subsequent approval, release and public-domain checks.

## Scope

The candidate is the static Vite build for the thirteen-stop documentary. The public route is `/`. Scene selection, the journal, studies and settings are local application state. Opening a fresh URL starts at sea level. The shaders and optional score use local assets. The requested review took place on loopback. Publishing, assigning a production domain and changing Vercel project settings require the owner’s approval.

## Verification evidence

| Check                           | Result                                                                                                                                                   |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit and scientific model tests | 45 passed in eight files.                                                                                                                                |
| Desktop and touch end-to-end    | 46 passed in 4.4 minutes using Chromium with recording disabled. The suite exercises both complete journeys and all input methods.                       |
| Cross-browser acceptance        | 20 passed in 3 minutes 32 seconds with the production headers on loopback. Chromium ran six cases, Firefox seven and WebKit seven. No skips or retries.  |
| Accessibility                   | 63 axe scans, 105 sampled contrast combinations and manual keyboard and accessibility-tree checks. The lowest sampled ordinary text contrast was 5.09:1. |
| Production artifact             | 52 public files. Four JavaScript chunks, the largest 413,969 bytes minified. TypeScript, ESLint, Prettier and the release checks passed.                 |
| Package audit                   | Zero known advisories in production dependencies at review time.                                                                                         |

The browser tests cover all thirteen studies and their sources, both journeys, responsive layouts and recovery from interrupted downloads and context loss. The [accessibility and device review](accessibility-review.md) identifies which checks ran in each engine. The [rendering profile](performance.md) covers frame-time distributions and warm GPU resource counts.

On an Apple M1, rapid travel had a 16.8 ms p95 frame interval in both viewports. Desktop p99 was 50.0 ms with a 383.3 ms maximum and 7.45% estimated missed refreshes. Portrait p99 was 33.3 ms with an 83.3 ms maximum and 2.01% estimated missed refreshes. Both terminal arrivals measured 16.8 ms at p99 across both viewports. Each of six warm returns retained four GPU buffers, six textures and one shader program. These figures describe a local desktop GPU at two viewport sizes.

## Release decisions

- **Composition.** One toolbar map opens all thirteen destinations. Removing the floating desktop rail restores the open right side of the horizon, the trench wall and Earthrise. A narrower survey beam, lower near-floor perspective and fewer bright motes emphasize the distance between the observer and the hadal ridge. The midnight lamp starts off and sits ahead of the water-conditions disclosure. The visitor’s lamp and the anglerfish’s luminous lure have distinct sources.
- **Reading.** A feathered backing protects text over clouds, coral and Webb imagery. Short portrait layouts give the terminal study marker a separate row above the title. The map associates each distance with its destination, closing a dialog restores focus to its opener, and recalling a faded title moves keyboard focus to the heading as soon as it becomes available.
- **Recovery.** Interrupted plate requests retry while the station is still active. WebKit needed one animation frame with the failed source cleared before it would fetch the same URL again. Leaving the station cancels its pending retry. Loss of WebGL keeps the current position and science controls visible. The settings panel can start a fresh renderer in place after context loss. If the graphics module itself failed to download, settings instead offers an explicit reload at sea level after the connection returns. All study controls and source notes arrive with the application entry so an interrupted later JavaScript request cannot strand the reader. Storage restrictions leave the journal usable in memory. Sound is optional.
- **Ownership.** Station geometry releases particle attributes and textures when it leaves the render window. The CPU retains a 16 KiB cloud-density array for reuse. Production avoids synchronous Three.js shader diagnostics on a cold transition. The development build keeps diagnostics, and the browser suite checks actual rendered pixels. The unused postprocessing packages were removed.

## Static hosting checks

The Vercel configuration validated against the published schema. A local HTTP server mapped the declared headers to built files. All JavaScript, CSS, fonts, images and font licenses returned 200. The root, favicon and 1200 × 630 social image loaded. Missing assets, source files, documentation movies and an unknown path returned 404. The production output directory is `dist/`. The portfolio documentation links to the repository screenshots and films. The CLI upload ignore file excludes local environment files and review media. [Vercel static configuration](https://vercel.com/docs/project-configuration/vercel-json)

| Resource                 | Policy                                                                                                                                                                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTML                     | Revalidate on each visit so the entry references the current asset hashes.                                                                                                                                                    |
| Hashed JS, CSS and fonts | Public immutable caching for one year.                                                                                                                                                                                        |
| Named WebP scene assets  | Public caching for one day, followed by revalidation.                                                                                                                                                                         |
| Browser permissions      | Same-origin scripts and connections. Runtime styles support shader projections and the controls. The policy blocks frames and plugins and disables camera, microphone and geolocation access.                                 |
| Sharing                  | The build uses the Vercel production project hostname or the supplied HTTPS `SITE_ORIGIN`. A build with a test hostname produced absolute Open Graph, Twitter and canonical URLs. Local builds have relative preview imagery. |

Chromium exercised reading, IndexedDB, Web Audio and a live descent with those headers. The run reported zero CSP violations or page errors. The artifact check verifies expected file types, missing development entry points and common embedded credential signatures. The production dependency audit returned zero known advisories. Browser and CDN compression and distribution from the final domain still need an approved hosted smoke test.

## Manual acceptance checklist

- [ ] On a fresh visit, confirm the sunrise and muted sound. Descend through the waterline with a wheel or swipe, reverse partway, then press **Home**.
- [ ] At midnight, find and toggle **Observation light**. Continue to Challenger Deep, inspect the final sounding, and take the route back to sea level.
- [ ] From the map, visit Earthrise and change a lunar phase. At the cosmic frontier, compare the observed field and reconstructed web. Open a source, close it with **Escape**, and confirm the same reading.
- [ ] With a physical phone, rotate while a study is open. Check safe areas, browser chrome, target reach and interruption/resumption of audio. Repeat a longer trip on battery.
- [ ] With a screen reader, navigate the map, adjust a study and return from its source. Confirm the destination announcements, descriptions, controls and focus order using actual spoken output.
- [x] On the public domain, verify a fresh browser visit, the root and missing-asset responses, social crawler metadata, content encoding, caching and security headers. See the [deployment report](release-v1.md). Physical mobile-network testing remains open.
