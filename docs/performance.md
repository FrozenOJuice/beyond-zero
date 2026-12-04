# Rendering and resource acceptance

This report records the published documentary’s benchmark. The [connected passage audit](final-audit.md) records current frame intervals, resource counts and loading measurements. To profile the local production build, run `node scripts/profile-connected-journey.mjs http://127.0.0.1:4188`. Append `--repeat-only` to sample the warm surface after four map-driven circuits. Run without other browser work or video capture for meaningful timings.

## Reproduce the profile

Use a production build and run one visible rendering workload at a time. In one terminal run `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`. In another terminal run the following, sequentially.

```sh
node scripts/profile.mjs http://127.0.0.1:4173
node scripts/profile.mjs http://127.0.0.1:4173 --portrait
```

Each run creates a fresh Chromium browser at device scale factor one. At sea level it samples 1.6 seconds of `requestAnimationFrame` intervals to estimate the refresh period. Three complete circuits follow. Each descends through all five underwater stations, returns through the surface, ascends through seven sky stations, and returns to sea level. The first circuit includes normal button-driven arrivals at the trench and cosmic frontier. The remaining passages use wheel input with 540 ms between commands to stress asset turnover. Audio starts muted. The benchmark is outside the application bundle.

The JSON reports percentiles, maximum interval, intervals over 50 ms, and estimated missed refreshes. For interval `t` and calibrated refresh period `r`, the estimate is `max(0, round(t/r) − 1)`. Divide the sum by sampled plus missed frames for the percentage. These are browser scheduling measurements. A GL draw counter confirms that the scene continued rendering. The method cannot establish individual GPU execution time, compositor presentation time or physical phone thermals.

## Loading costs

Phase 6 produced a 514 kB application entry and a 961 kB renderer chunk. The production candidate (`index-BAEQuP01.js`) imports the standalone GSAP Observer, compact Zod API and Drei performance monitor directly. Vite emits the Three core and WebGL modules separately from the scene. The largest release chunk is the 413,969-byte application entry, below Vite’s unchanged 500 kB advisory threshold.

The entry includes the journal, source notes and all thirteen studies. Once the app starts, those controls remain accessible if later asset requests are interrupted. The three rendering chunks load for live WebGL. The CSS, fonts and scene imagery have their own cache lifetimes.

| JavaScript in the profiled builds         |     Phase 6 |     Phase 7 |
| ----------------------------------------- | ----------: | ----------: |
| HTML entry plus its module preloads       |   513,746 B |   413,969 B |
| Same entry files, gzip level 9            |   172,033 B |   139,669 B |
| All JS requested by the initial live view | 1,474,997 B | 1,381,240 B |
| Same live JS files, gzip level 9          |   425,450 B |   397,382 B |

Sizes sum minified production files and separately compressed equivalents. A fresh browser requested only the sea surface from the media directory before travel. Hashed bundles and fonts are configured for a year of immutable caching; named scene files use a one-day freshness window with revalidation. The HTML can revalidate on every visit. The local profiling server served files directly. Hosted compression and edge cache behavior still need a post-approval smoke test. [Production configuration](../vercel.json)

## Resource audit

The media directory contains 29 WebP files totaling 3,084,914 bytes. Expanding every image concurrently at four bytes per pixel would take about 113.8 MiB before mipmaps and other allocations. The two largest decoded images are the 1920 × 1080 Webb fields, about 7.9 MiB each. The surface starts with its own plate; moving the camera changes the neighboring image window. A whale-fall stage or atlas texture is requested on selection. Deep and sky plate effects explicitly release textures. Disposal of the galaxy geometries releases the position, color and point-size buffers on departure. The sparse midnight exposure and lower-resolution tiers retain the same scientific data.

The water, sky, depth, planet and galaxy effects use local shaders. They share one WebGL context. The 128 × 128 noise field keeps 16 KiB of CPU data between visits, while each drawing pass releases its own texture. Galaxy geometries use the already-typed position, color and diameter arrays directly. Fish use instancing, and suspended particles use a single point draw. Development builds retain synchronous shader diagnostics; production checks use rendered pixels and avoid the debug log query on the critical path. The low tiers scale the drawing buffer and reduce school and particle counts. The Web Audio graph allocates two stereo Float32 buffers, about 1.95 MiB in total at 16 kHz, only after listening is enabled. Muting tears down the graph. [Rendering architecture](architecture.md) · [Sound design](sound-design.md)

## Regression found during traversal

The old deep-water particle geometry detached its position and seed attributes before Three.js received the geometry disposal. Two trips from sea level to the reef produced two additional 2,400-byte position buffers and two additional 800-byte seed buffers. In the longer stress route the exact sea-level GL buffer count rose from 4 to 8, 12 and 16. The corrected geometry owns its attributes until disposal. The profiler counts successful allocations and explicit deletions using weak references, then checks the warm sea-level counts after each circuit. Chromium collects garbage before each heap snapshot. The driver’s private allocation budget is outside the scope of these counters.

## Measured passage times

Chromium 159.0.8154.6 ran headless on an Apple M1 with ANGLE Metal. The desktop viewport was 1440 × 900 and the portrait viewport was 412 × 839. Both calibrated at 16.7 ms. Each build started in a fresh browser on loopback. The candidate submitted its first GL draw at 659 ms on desktop and 489 ms in portrait. The Phase 6 desktop baseline was 635 ms. These single cold-load observations include browser and driver startup. They do not establish network or device load-time guarantees.

| Build and viewport | Segment        | Intervals |  Median |     P95 |     P99 |      Max | Over 50 ms | Estimated missed |
| ------------------ | -------------- | --------: | ------: | ------: | ------: | -------: | ---------: | ---------------: |
| Phase 6 desktop    | Wheel passages |     2,481 | 16.7 ms | 16.8 ms | 49.9 ms | 516.6 ms |         14 |      144 (5.49%) |
| Phase 7 desktop    | Wheel passages |     2,396 | 16.7 ms | 16.8 ms | 50.0 ms | 383.3 ms |         22 |      193 (7.45%) |
| Phase 7 desktop    | Trench arrival |       299 | 16.7 ms | 16.7 ms | 16.8 ms |  33.4 ms |          0 |        2 (0.66%) |
| Phase 7 desktop    | Cosmic arrival |       438 | 16.7 ms | 16.8 ms | 16.8 ms |  50.1 ms |          2 |        6 (1.35%) |
| Phase 7 portrait   | Wheel passages |     2,485 | 16.7 ms | 16.8 ms | 33.3 ms |  83.3 ms |          4 |       51 (2.01%) |
| Phase 7 portrait   | Trench arrival |       293 | 16.7 ms | 16.7 ms | 16.8 ms |  16.8 ms |          0 |        0 (0.00%) |
| Phase 7 portrait   | Cosmic arrival |       441 | 16.7 ms | 16.8 ms | 16.8 ms |  16.8 ms |          0 |        0 (0.00%) |

In the final run, the largest desktop interval (383.3 ms) coincided with the solar-system scene. The largest portrait interval (83.3 ms) coincided with the reef. Rapid-travel frame delivery remains uneven on the desktop despite the smaller worst interval compared with Phase 6. The final run missed an estimated 7.45% of refreshes versus 5.49% in the baseline. Both intentional finale passages held a 16.8 ms p99. Asset-upload stalls under rapid reversal and sustained travel on physical devices remain acceptance limitations.

The earlier rapid-travel review exposed a 749.9 ms interval. A focused six-leg trace on that build captured a 100 ms reef return, with two plate uploads of 21 and 31 ms and a 32 ms shader-program diagnostic in one long frame. This prompted disabling the synchronous diagnostic in production. The exact cause of the 749.9 ms outlier was not established.

## Memory after each circuit

| Release viewport | Cold surface heap | First return | Second return | Third return | Warm DOM nodes / event listeners |
| ---------------- | ----------------: | -----------: | ------------: | -----------: | -------------------------------: |
| Desktop          |          5.01 MiB |     8.41 MiB |      8.67 MiB |     8.91 MiB |                        155 / 221 |
| Portrait         |          5.01 MiB |     8.40 MiB |      8.71 MiB |     8.92 MiB |                        155 / 221 |

All six warm returns retained 6 textures, 4 buffers, 1 program, 1 vertex array, 3 framebuffers and one canvas. Desktop traversal created and deleted 676 and 672 buffers respectively. Warm DOM counts stayed constant. From the first to the third return, post-collection JavaScript heap changed by +0.50 MiB on desktop and +0.52 MiB in portrait. The benchmark retains frame samples and the browser retains resource timings. Three circuits establish bounded GL resources over this route. Extended memory-pressure and thermal soak tests remain open.
