# From the ocean to the cosmic web

Hold **Arrow Up** from the surface. Release to coast, drag to look behind you, or reverse with **Arrow Down**. On touchscreens, the left side controls travel and the right side controls the view. Select the distance reading for its reference and the local field study. **Home** returns to the ocean.

[Continuous ascent and reversal](recordings/connected-ascent.mp4) · [Desktop frames](screenshots/passage/ascent/flight.jpg) · [Portrait frames](screenshots/passage/ascent/portrait.jpg) · [Still-view atlas and cosmic web](screenshots/passage/ascent/instruments.jpg)

## What to look for

- Inside the cloud bank, vapor passes on both sides. Above it the water occupies a shrinking footprint on Earth. The long sightline at the horizon reveals curvature first. The luminous atmospheric limb thins as the observer leaves.
- The ISS truss and its solar arrays pass in front of Earth. During lunar transfer, Earth contracts to a disk. The camera sweeps around the lunar limb as the cratered face turns across the view, then departs along the tangent.
- The inner-system track turns sunward before passing the giant planets. Try looking over your shoulder after a flyby. The body is still there, receding behind you. Saturn’s rings have an inner opening, separate bands and an inclined plane.
- The route skirts a star-forming nebula with an illuminated rim and dark dust. The readout identifies the galactic outskirts and then the view beyond the Milky Way. These labels describe a gradual change of scale. Farther out, the stellar disk resolves into a spiral, neighboring galaxies emerge, and the view opens onto the filaments and voids of a wider survey. Drag to see structure beyond the forward view.

## Guided flybys

On sustained input the camera turns toward the upcoming world shortly after passing the previous one. Reversing travel changes which body comes next. A drag holds the chosen view while stopped. Once the drag ends, travelling gradually brings the next subject back into frame. The station and Moon share their optical coordinates with the camera guide. The station pass follows its solar arrays above Earth, and the lunar pass frames the cratered limb. Between bodies, the optical track varies with the size of the approaching world. Travel speeds up between planets and eases near each center. The camera holds the departing world briefly before turning toward the next approach. The ISS is the only orbital spacecraft on this route. The return from the Moon to the ISS takes about eight and a half seconds with the travel key held. Most of the reentry acceleration comes below the station and tapers out above the waterline.

[Current ISS, lunar swingby and planetary transfers](recordings/lunar-swingby.mp4) · [Earlier guided outward and return flight](recordings/guided-round-trip.mp4) · [Station, lunar limb, Venus after a drag, and midnight anglerfish](screenshots/passage/ascent/guided-encounters.jpg)

## Measurements and rendering

The instrument uses height above mean sea level through low orbit, geocentric distance on lunar transfer, and heliocentric distance on the planetary leg. The final reading is a present-day radial survey scale. The redshift instrument computes lookback time independently. The six studies cover auroral activity, circular orbits, lunar phases, planetary comparisons, stellar evolution and cosmological redshift. They use the existing journal IDs and sources. The planet atlas can be used while the observer holds position at any planetary flyby. [Space models and references](space-science.md)

The camera follows a compressed path. Station size and position, planetary alignments, moons, weather, auroral activity and observing epochs are illustrative. The lunar mesh has generated crater relief. The neighboring spirals represent a Local Group arrangement, and the filament distribution is a seeded sample. The star and galaxy coordinates are illustrative. The travel limit bounds the camera survey. [Artwork and textures](deep-space-art.md)

Bodies are placed in a common optical frame. The renderer subtracts the camera position and applies a local unit in double precision before sending transforms to the GPU. Earth’s ray intersection and the foreground meshes use the same view direction. Planet textures are requested ahead of their encounters, and the larger particle buffers are constructed progressively. Returning to sea level releases the space renderer’s GPU resources.

## Review

Early desktop captures showed the distant planets crowded together over the Moon. The inner-system track now bends away from the lunar sightline. A slower lunar transfer, crater-scale shading and lower framing make the terrain legible. An initial Saturn pass left its rings nearly edge-on. Changing their projected inclination exposed the gap beside the planet on desktop and in portrait. An orbital pass also revealed long streaks in the procedural weather. Mapped cloud cover now drifts above the Coral Sea coastline, with separate night emission and smaller-scale cloud detail. The screenshot sheets use the live renderer with motion paused. The 52-second film uses sustained keyboard input and brief coasts at the station, Moon, giant planets and stellar cloud. It ends with a reversal into the galaxy field.

The ISS is a simplified silhouette at close range. Crater locations and distant galaxies are illustrative. Small planets and dim stars can be hard to pick out during a fast pass on a phone-sized viewport. The physical-device and assistive-technology limitations in the [accessibility review](accessibility-review.md) still apply.

An unrecorded sustained ascent reached the 46 Gly survey reading in local production Chromium on an Apple M1 at 1,120 × 650 CSS pixels and device pixel ratio 1. Of 2,401 animation-frame intervals, the median was 16.7 ms, both the 95th and 99th percentiles were 16.8 ms, and one interval exceeded 25 ms. The maximum was 33.4 ms. These are browser frame intervals from one run, including first-use texture requests. The portrait captures use a 390 × 844 emulated viewport.

Verification passed 53 unit tests, ten desktop/touch browser checks and fifteen cross-browser acceptance checks. The production suites exercised all six space studies, the four deep-ocean studies, keyboard and wheel travel, source detours, still imagery and graphics recovery. A separate continuous return crossed the waterline into the reef. Reviewing the portrait fallback exposed overlapping galaxy photography and filament marks. The static projection now has a dedicated dark background.

During the guided flyby review, sustained keyboard input carried the camera past the station, across the lunar limb and through the inner planets to the 46 Gly survey reading in about 93 seconds. Reversing the same input brought it back through the waterline. A separate pointer check turned the view away from the Sun before a wheel movement to Venus. Venus was visible in the resulting frame. The ocean comparison shows the brief anglerfish glance at 1,289 m with the adjacent wall still visible.

The production build, lint, formatting and 56 unit tests passed. All ten desktop and touch Chromium passage checks passed. Of the fifteen cross-browser checks, fourteen passed on the first run. The Firefox tablet keyboard check timed out waiting for the reef during simultaneous video capture and passed on an isolated rerun. Tablet and phone checks used emulated viewports.
