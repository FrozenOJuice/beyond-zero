# Portfolio readiness audit

December 5, 2026 · [Fresh visual evidence](evidence/2026-12-05-01afc31/README.md) · [Local production preview](http://127.0.0.1:4200/)

## Checkout and asset provenance

The sole listed worktree was `/Users/joeldehoog/Developer/beyond-zero`. It started clean on `main` at `01afc319e8f07b2cf9c29468f4adb9760cf4607b`, matching the local `origin/main` tracking ref. The preceding cloud-shape correction at `3f4d15f` is in its ancestry. The current entry mounts the connected passage. Its flight controller, waterline, shelf grade and wall framing, guided ISS and lunar flight, nearby stops, quiet upper-air interval, viewing mode and journal match the current design and source. The historical Vercel release has a separate verification record.

Vite rebuilt the checkout with its installed dependencies. Browser acceptance and the review preview use port 4200. Firefox rejected the initial 4190 preview port, which was used for Chromium evidence capture. All 28 direct versions matched the lockfile. The release checker counted 69 files. An independent HTTP comparison matched the bytes of every served file against `dist/`, including terrain worker, shaders as bundled in JavaScript, fonts, textures and still plates. The manifest records the exact reviewed outputs. Only this report and its evidence were added to the working tree. [Asset checksums](evidence/2026-12-05-01afc31/production-assets.sha256) · [Connected architecture](architecture.md) · [Asset provenance](artwork.md)

## Visual and experiential findings

| View             | What the running build shows                                                                                                                                                 | Remaining weakness                                                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open water       | The cleanest opening composition. The horizon and reflected sunlight anchor the camera as wave slopes and the reflection move at different rates.                            | At steeper look angles the broad water can have fewer strong depth cues. The near-zero waterline frame shows a pronounced banded refraction effect.     |
| Sunlit reef      | Foreground coral, fish schools and the slope give clear separation at different viewing distances. The neutral world lighting leaves the spectrum exercise visually legible. | Closest coral shapes still read as procedural, and the angle can fill the whole frame with the slope.                                                   |
| Twilight         | The increasingly blue water, wall and small drifting organisms carry the feel of a physical descent.                                                                         | The detailed wall can compete with small fauna. Still captures understate marine movement.                                                              |
| Midnight         | Survey light gives the exposed ridge a tangible contour. The dark side of the view gives the lure and nearby life context.                                                   | The animals are easy to miss on a first pass, especially on a phone.                                                                                    |
| Abyssal plain    | The whale fall is a specific, recognizable subject on sediment, and the change of feeding resources gives the visit a useful purpose.                                        | Some guided framings place the skeleton at the edge. An encounter in motion tells the story more clearly than the stop still.                           |
| Challenger Deep  | The beam across the trench floor and the depth reading create a quiet conclusion. The pressure and Everest comparison give the measurement meaning.                          | The terminal frame is visually spare. Lead with the approach and study if featuring this stop.                                                          |
| Lower atmosphere | Water is visible through openings in the bank. Camera-relative cloud movement gives more depth than the top-down still alone suggests.                                       | Some small formations in the broad overhead view feel similar in shape, and depth is less clear after the camera settles high above them.               |
| Upper atmosphere | The darkening sky, thinning limb and optional quiet interval make the transition readable.                                                                                   | The aurora in close review resembles neatly spaced parallel ribbons.                                                                                    |
| Earth orbit      | The ISS moves clearly against the limb and is a stronger hero view than orbit alone.                                                                                         | Earth’s near-orbit map looks soft at desktop size, and the unoccupied orbit stop has little foreground scale reference.                                 |
| Lunar passage    | The spherical silhouette, changing apparent size and turn past the limb communicate a flyby.                                                                                 | The close-up shows vertical relief streaks and an overbright, low-contrast face.                                                                        |
| Solar system     | Jupiter’s bands and Saturn’s rings give distinct shapes on approach. Outbound encounters connect into one flight.                                                            | Compressed alignment puts several bodies close together in the field of view. Small distant bodies can look like dots.                                  |
| Between stars    | The red dwarf and companion provide a simple handoff to interstellar scales.                                                                                                 | This stop feels most like an illustration when parked. A centered bright sphere, small companion and dark field supply few visible parallax references. |
| Cosmic frontier  | The pullback is the strongest expression of scale. The denser structures and voids read as a larger distribution.                                                            | The terminal tapestry is harder to interpret in one still. Pair it with the pullback and lookback-time study.                                           |

The renderer keeps a moving viewpoint over shader-driven water and cloud volumes, depth-tested habitat geometry and rebased space objects. The waterline and reef are the clearest demonstrations of connected travel. The upper atmosphere and empty interstellar spans can read as a moving background when viewed straight ahead or parked because foreground references are scarce. The live journey retains spatial travel there. The static fallback deliberately uses stills and generated structural views.

The nearby navigator, serif stop names and monospaced measurements form a consistent hierarchy. Dense place names compete with the numeric column in portrait, and the small distance button is easy to overlook as the study entry. On-screen travel and the hide/restore control make the screen useful across input modes. Arrow thrust builds and coasts. A reversal retains the continuous path. Guided framing makes the orbital flyby easy to follow, while some outer-planet encounters still reward slowing down or turning to look.

The audio is opt-in and synthesized in Web Audio. Its gain and filtering follow the route, with a deliberate upper-air gap before the optional orbit-and-beyond score. The browser suite measures silence and output on both sides of the gap and tests volume and preference restoration. The audio findings concern the implemented mix and browser signal. A calibrated listening and device-speaker review remains open. [Sound design](sound-design.md)

## Functional review

- Sustained keyboard travel, area flights and reversal reached both terminal readings. The production checks exercised arrow and wheel travel, drag look, interrupted flights, the Home action and keyboard/touch restore of the hidden interface.
- All 13 study overlays and their source sheets opened in a phone viewport. Probe controls and presets were exercised in the production suite, including wind, sounding, spectrum, deep observations, lunar geometry, Saturn selection and redshift. The source detour retains the probe. Journal navigation and study replay retain the stable IDs and reading history.
- The direct Chromium touch sample moved from +1.5 m across the surface to −0.7 m, returned in the reverse gesture, then changed the image with a look gesture while holding the same altitude. An axe scan reported zero violations on each of the 13 scanned study states. The suite also checks viewport changes, names and modal focus.
- Fresh visits are muted. Audio track preferences and volume survive reload. The in-app motion override is session state. The system reduced-motion setting is read on load. The journal’s session fallback remains readable if browser storage is denied.
- The suite exercised forced WebGL context loss, loading with WebGL unavailable, blocked module and texture downloads, and position-preserving recovery. Static readings and notes remain available during failure. [Touch and study log](evidence/2026-12-05-01afc31/study-touch-audit.txt)

## Scientific and technical claims

The 13 studies use independent probe parameters. The route uses compressed optical coordinates and names reference frames separately from the displayed science values. This distinction should also appear in portfolio captions.

- Shallow studies compare wind-driven chop with a fixed illustrative swell, pure-water wavelength absorption, and a standard-atmosphere profile. The textures and clouds visualize a reconstructed day. [Near-surface study models](studies.md) · [NASA standard atmosphere](https://ntrs.nasa.gov/citations/19770009539)
- The 1,000 m daylight cutoff is an authored limit for the ocean model. Twilight migration is an illustrative cohort, midnight light uses distinct organism examples, and the 4,500 m whale fall reconstructs a broader ecological sequence. The final 10,935 m reading is based on a published Challenger Deep survey. The pressure output is computed independently. [Ocean models and sources](ocean-science.md) · [MBARI migration research](https://www.mbari.org/project/vertical-migration-studies/) · [NOAA depth survey](https://repository.library.noaa.gov/view/noaa/33477)
- The ISS preset illustrates a circular orbit at 420 km. The lunar figure changes illumination for an observer on Earth, and the atlas compares reference radii, semimajor axes and orbital periods on separately selected scales. The flybys use staged positions. [JPL constants](https://ssd.jpl.nasa.gov/astro_par.html) · [NASA Moon phases](https://science.nasa.gov/moon/moon-phases/) · [Space models](space-science.md)
- The star tracks show possible outcomes under simplified assumptions. The cosmology study separates lookback time from present radial distance using an expansion model. The 46 Gly camera endpoint is a rounded survey scale. The live cosmic structure is seeded geometry, and the separately credited Webb imagery belongs to notes and still presentation. [Distance measures in cosmology](https://arxiv.org/abs/astro-ph/9905116) · [All thirteen studies and references](discovery-science-audit.md)

## Engineering assessment

The strongest engineering story is the reversible route from sea surface through depth and astronomical scales. The water shader samples a separate habitat render, bathymetry tiles stream from a worker, and the space renderer subtracts the observer in double precision before sending local transforms to WebGL. Deep water, Earth textures and outer scenes load on approach. Frame-dependent drawing-buffer scaling caps fill cost. The static renderer and the DOM studies remain useful when graphics fail.

Source boundaries are understandable around motion, optics, models and persistence. Shared catalog IDs keep reading history compatible. The jump lookup still uses display labels to find some stable sites, so renames depend on the replay mapping test. Older documentary modules, styles and stills raise maintenance cost. Tests target the connected entry separately from the archived release.

## Fresh performance measurements

Headless Chromium on an Apple M1 with ANGLE Metal, 1440 × 900 CSS pixels at device pixel ratio 2. The renderer capped the drawing buffer at 1624 × 1015. The cold loopback load event completed at 157 ms and the first WebGL allocation occurred at 555 ms. The measured initial resources transferred about 2.56 MB. The allocation time is a startup proxy.

| Route segment                                 | Duration | Mean fps | p95 / p99      | Longest interval | Over 25 ms |
| --------------------------------------------- | -------: | -------: | -------------- | ---------------: | ---------: |
| Parked at surface                             |    3.6 s |       60 | 16.7 / 16.8 ms |          16.8 ms |          0 |
| Surface to Challenger Deep                    |   34.0 s |       59 | 16.8 / 16.8 ms |         166.7 ms |         12 |
| Challenger Deep to waterline                  |   26.7 s |       59 | 16.7 / 16.8 ms |         366.6 ms |          4 |
| Surface to cosmic frontier                    |   67.3 s |       60 | 16.8 / 16.8 ms |         100.0 ms |         16 |
| Cosmic frontier to Open water region at +51 m |   60.1 s |       60 | 16.7 / 16.8 ms |          50.0 ms |          9 |

Held-key travel reached both termini and reversed through both routes. The cosmic return profile ends at first entry to the Open water region. The depth-stop series and separate waterline review cover the final approach to the opening height. The 16.7 ms median across all segments hides occasional visible hitches. This sample identifies the worst return interval as an outlier. Determining its source needs a browser timeline and a repeat on the target device. The intervals over 25 ms mark delayed callbacks on this run. [Raw frame and allocation profile](evidence/2026-12-05-01afc31/frame-profile.txt)

Four map-driven circuits ran after the held-key run. At each warm surface return the context had 65 buffers, 13 textures, 10 programs, 14 vertex arrays, six framebuffers and one renderbuffer. Post-collection heap samples were 10.54, 10.70, 10.69 and 10.80 MiB. These counts show stable ownership over this sample and complement the dedicated reef-particle disposal test.

A separate cold visit and stop series confirmed about 2.55 MB of starting resource bodies. The first jump to Challenger Deep added 0.62 MB, including the deep scene, bathymetry worker and two textures. The ISS stop added 0.89 MB for space setup and maps. The lunar and giant-world stops added 0.43 MB and 0.12 MB respectively. The sampled outer stops added no downloads after their upstream requests, and the run had zero failed requests. [Environment request record](evidence/2026-12-05-01afc31/asset-streaming.txt)

## Recommended portfolio sequence

1. Open with the moving sunrise and waterline crossing into reef geometry.
2. Show the abyssal whale fall for story and the Challenger Deep pressure comparison for science.
3. Cut from the cloud escape to the ISS against Earth, then a ringed-planet approach.
4. End on the galactic pullback and change redshift to show two different measurements for the same observation.

Lead the case study with reversible continuity, the separation of optical and physical scales, the terrain worker, and recovery that keeps studies available. Use motion where possible for the sparse views. [Technical case study](case-study.md)

## Verification and verdict

**GO for portfolio review.** The connected ocean and space journeys demonstrate a coherent authored route and substantial rendering and interaction work. Lead with the waterline, reef, ISS and cosmic pullback. For a broader release, confirm physical-device and spoken screen-reader behaviour and profile the isolated long frame on the ocean return. The lunar streaking, soft orbital map and sparse interstellar stop are the clearest visual polish candidates.

Formatting, lint, type checking, build and artifact inspection passed. Vitest passed all 62 tests and the Chromium desktop/touch regression run passed all 32. The npm advisory check returned zero known vulnerabilities.

The cross-browser run on port 4200 recorded 47 passes. Firefox and WebKit each passed all 16 checks. The one Chromium entry errored with `ENOSPC` while Playwright closed the context and wrote trace artifacts. All three isolated reruns passed the forced loss and recovery check. The initial port 4190 allowed the Chromium regression run and was blocked by Firefox. Its Chromium acceptance segment also recorded a timing-sensitive map assertion that ended at −13 m, short of returning above the previous −12 m anchor after the interruption. The 4200 cross-browser run and all four isolated Chromium repeats passed that map check. [New verification logs](evidence/2026-12-05-01afc31/verification.txt)

## Remaining limits

Physical iOS and Android devices, spoken VoiceOver/NVDA/TalkBack, driver memory in bytes and long-session heat remain separate acceptance checks. Browser animation-frame intervals describe page cadence and short-run allocation counts describe object ownership. Hosted CDN and social-preview behaviour are documented for the earlier release.
