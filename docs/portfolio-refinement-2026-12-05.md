# Portfolio refinement and verification

December 5, 2026 · [Final portfolio collection](portfolio/final/README.md) · [Local production preview](http://127.0.0.1:4200/)

The review build uses the working tree on `main` at base commit `a76c8b98dc1306ea741064e8ca387024ffc754f8`, with the local refinements identified in the collection manifest. The camera route, motion, controls and science catalog retain their approved behaviour.

## Targeted changes

- **Lunar close-up.** Project crater relief through three weighted surface charts to avoid the stretch where a single projection becomes edge-on. Compute tangent shading on the normalized local surface and use a filtered macro-relief sample. The actual close-pass composition retained the broad crater formations and dropped the long vertical scratches.
- **Earth orbit.** Use a dedicated higher-resolution day map, add registered Blue Marble ground detail to the Coral Sea tile and use seam-aware texture gradients with more anisotropy for shallow viewing angles. The close orbital frames show more land texture and clearer coastlines without changing the ISS pose, Earth limb or lighting cues. The near-orbit textures remain deferred and are released with the sky pass. They increase peak orbital texture storage and the transfer on ascent. [Sources and credits](deep-space-art.md)
- **Between stars.** Place a faint rotated volume and a depth-tested star layer behind the existing red dwarf and companion. The warmer dust and dark companion separate the planes while the visitor is stationary. The later nebula remains a separate encounter. The added subjects are illustrative.
- **Ocean return.** Keep one deterministic reef habitat per renderer. Release its positions, instanced buffers and particle geometry when leaving the shelf. Retain its existing material programs and sea-fan texture until the renderer unmounts. The 768 × 768 fan texture costs about 3 MiB including mipmaps in exchange for avoiding another first-use upload. Context recovery creates a fresh renderer and habitat.
- **Browser acceptance.** The map interruption test now waits for visible outbound movement, applies reverse scroll, checks shallower movement from the interruption point and verifies the old target stays cancelled. This tests interruption independently of whether a short impulse returns all the way above the previous anchor. The previous `ENOSPC` harness failure was addressed for this rerun by disabling retained traces. The preview uses port 4200, accepted by all three browsers.

## Investigating the long frame

The audit's 366.6 ms ocean-return interval had no stack trace. A targeted reproduction flew to Challenger Deep and then held Arrow Up to the waterline, with per-call WebGL timing and a Long Tasks observer. On the starting implementation, the return had an 83 ms interval at the −558 m instrument reading, overlapping a 70 ms main-thread task and a 15 ms texture upload. This places a smaller hitch at the reef re-entry and establishes a narrower diagnosis than the original outlier.

An intermediate CPU-only cache still showed a 67 ms interval and a 14 ms upload at −558 m. The final resource split produced zero intervals over 25 ms, zero observed long tasks and zero sampled WebGL calls over 8 ms on the equivalent targeted return. The isolated 367 ms event has no proven attribution. [Baseline return](portfolio/final/ocean-return-baseline.json) · [Refined return](portfolio/final/ocean-return-refined.json)

## Full-route performance

The loopback production run used Chromium with ANGLE Metal on an Apple M1, a 1440 × 900 viewport at DPR 2 and a 1624 × 1015 adaptive WebGL buffer. A cold visit recorded 43 ms to the load event, 430 ms to first observed WebGL allocation and 2.56 MB of initial resource transfer. The allocation timestamp is a startup marker. All four timed legs averaged 60 page frame callbacks per second. With the production preview running, repeat this profile with `node scripts/profile-connected-journey.mjs http://127.0.0.1:4200`.

| Continuous keyboard leg                      |   Time | p99 interval | Longest interval | Intervals over 25 ms |
| -------------------------------------------- | -----: | -----------: | ---------------: | -------------------: |
| Surface to Challenger Deep                   | 33.8 s |      16.8 ms |          50.1 ms |                    8 |
| Challenger Deep to waterline                 | 26.4 s |      16.8 ms |          16.8 ms |                    0 |
| Waterline to cosmic frontier                 | 67.3 s |      16.8 ms |         133.4 ms |                   13 |
| Cosmic frontier to lower atmosphere at +52 m | 60.1 s |      16.8 ms |          50.1 ms |                   11 |

The 133.4 ms outward spike remains visible in the distribution. Orbital detail adds about 790 KiB of transfer on approach. After four jump-based ocean and space circuits, the warmed surface consistently held 13 textures, 6 framebuffers, 65 buffers, 10 programs, 14 vertex arrays and 1 renderbuffer. JavaScript heap samples ranged from 10.30 to 10.52 MiB. [Full traversal and repeat resource profile](portfolio/final/frame-profile.txt)

## Acceptance

The build, release artifact check, strict TypeScript, lint and formatting passed. Vitest passed 62 of 62 tests. The production passage suite passed 32 of 32 desktop and touch checks. Cross-browser acceptance passed 48 of 48 checks across Chromium desktop, Firefox tablet and WebKit phone emulation. These included reversing area jumps, graphics context recovery and asset failures, unavailable storage, resize, keyboard focus, audio handoff, journal replay and reef particle buffer release. The loopback preview served all 70 production files with matching SHA-256 checksums. [Verification log](portfolio/final/verification.txt)

## Remaining release limits

Physical-device thermal performance, mobile browser chrome and spoken screen-reader behaviour need separate runs. Resource counts describe tracked WebGL objects and the short JavaScript heap sample. Long sessions, driver memory in bytes and hardware-presented frames require additional measurement. This build and its portfolio assets were reviewed locally.
