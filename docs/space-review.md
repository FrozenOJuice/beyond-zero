# Space journey visual review

Reviewed the ascent in Chromium on December 2, 2026. [Watch the complete upward journey](recordings/space-ascent.mp4). The recording starts at the ocean horizon, passes every upward station, visits Saturn and ends with the cosmic web and the Webb telescope field.

## Captures

| Subject                                   | Desktop · 1440 × 900                                         | Portrait · 412 × 839                                         |
| ----------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| Upper atmosphere                          | [Desktop](screenshots/space/desktop-upper.jpg)               | [Portrait](screenshots/space/mobile-upper.jpg)               |
| Magnetic field and particle precipitation | [Desktop](screenshots/space/desktop-upper-study.jpg)         | [Portrait](screenshots/space/mobile-upper-study.jpg)         |
| Earth orbit                               | [Desktop](screenshots/space/desktop-orbit.jpg)               | [Portrait](screenshots/space/mobile-orbit.jpg)               |
| Circular-orbit comparison                 | [Desktop](screenshots/space/desktop-orbit-study.jpg)         | [Portrait](screenshots/space/mobile-orbit-study.jpg)         |
| Departure from Earth orbit                | [Desktop](screenshots/space/desktop-orbit-departure.jpg)     | [Portrait](screenshots/space/mobile-orbit-departure.jpg)     |
| Earth–Moon transfer                       | [Desktop](screenshots/space/desktop-lunar-transfer.jpg)      | [Portrait](screenshots/space/mobile-lunar-transfer.jpg)      |
| Lunar Earthrise                           | [Desktop](screenshots/space/desktop-moon.jpg)                | [Portrait](screenshots/space/mobile-moon.jpg)                |
| Lunar phase geometry                      | [Desktop](screenshots/space/desktop-moon-study.jpg)          | [Portrait](screenshots/space/mobile-moon-study.jpg)          |
| Departing the lunar landscape             | [Desktop](screenshots/space/desktop-inner-solar-passage.jpg) | [Portrait](screenshots/space/mobile-inner-solar-passage.jpg) |
| Jupiter and Io                            | [Desktop](screenshots/space/desktop-solar.jpg)               | [Portrait](screenshots/space/mobile-solar.jpg)               |
| Saturn and its comparative orbital scale  | [Desktop](screenshots/space/desktop-solar-study.jpg)         | [Portrait](screenshots/space/mobile-solar-study.jpg)         |
| Carina star-forming region                | [Desktop](screenshots/space/desktop-stellar.jpg)             | [Portrait](screenshots/space/mobile-stellar.jpg)             |
| Proxima b alternate sightline             | [Desktop](screenshots/space/desktop-proxima.jpg)             | [Portrait](screenshots/space/mobile-proxima.jpg)             |
| Massive-star evolution                    | [Desktop](screenshots/space/desktop-stellar-study.jpg)       | [Portrait](screenshots/space/mobile-stellar-study.jpg)       |
| Stephan’s Quintet                         | [Desktop](screenshots/space/desktop-cosmos.jpg)              | [Portrait](screenshots/space/mobile-cosmos.jpg)              |
| Reconstructed cosmic web                  | [Desktop](screenshots/space/desktop-cosmic-web.jpg)          | [Portrait](screenshots/space/mobile-cosmic-web.jpg)          |
| Redshift and lookback time                | [Desktop](screenshots/space/desktop-cosmos-study.jpg)        | [Portrait](screenshots/space/mobile-cosmos-study.jpg)        |
| Expanded journey map                      | [Desktop](screenshots/space/desktop-map.jpg)                 | [Portrait](screenshots/space/mobile-map.jpg)                 |

Two further desktop captures show the progressive pullback through the [Milky Way](screenshots/space/desktop-milky-way.jpg) and the [Virgo cluster](screenshots/space/desktop-cluster.jpg).

## Changes made during visual review

- **Upper atmosphere.** The portrait crop retains the change from deep blue to green emission above the cloud deck. The aurora study boosts emission in the existing curtain while showing the path of precipitating particles. Passing meteor light stays localized.
- **Earth orbit.** The first portrait composition placed the study invitation across the station. Moving the invitation below the main arrays keeps their silhouette readable. The first recording showed a second Earth superimposed on the orbital scene during departure. Registering the orbital image inside one receding globe gives the transfer a continuous limb. The two transfer captures show its changing angular size. The comparison instrument holds the camera in low Earth orbit while changing the simulated satellite altitude.
- **The Moon.** Checked Earth against the high-contrast sky in both orientations. The nearby crater shifts more than the distant horizon during approach. First-quarter and full-Moon views connect the diagram to the visible phase.
- **Solar system.** A heliocentric passage separates the lunar landscape from Jupiter’s approach. The first mobile atlas globe touched the header and its information repeated the selected world. Reducing the mobile globe radius and removing the duplicate mobile readout left room for both the rings and the controls. The luminous side of Saturn occludes the far rings while the near rings cross the disk.
- **Interstellar space.** The Webb crop retains the bright ridge against the excavated cavity. The two alternate sightlines give the chosen star system its own title, distance and orbital period. Reopening the stellar-evolution study restores the star-forming region.
- **Cosmic frontier.** A first pullback made the galactic nucleus look like a narrow streak. Changing the central star distribution and adding integrated spiral-arm light resolved the bulge. Increasing the filament exposure made the cosmic web legible in portrait. The finale identifies the Webb image separately from the present-day survey scale.

## Measured rendering

Measurements used an Apple M1 with Chromium's ANGLE Metal renderer, one browser viewport at a time, and device scale factor one. The desktop drawing buffer was 1440 × 832. The first portrait timing pass exposed a change in viewport height when a reference caption wrapped. A fixed-height, text-scalable portrait instrument row kept the final portrait drawing buffer at 412 × 776 throughout the six stations and the sampled passage. Each settled station was sampled for approximately 1.4 seconds. The cosmic passage was sampled for 3.5 seconds. WebGL draw-call counters confirmed that rendering continued during sampling. Video recording was disabled for these measurements.

| View                          | Desktop median / 95th percentile | Portrait median / 95th percentile |
| ----------------------------- | -------------------------------- | --------------------------------- |
| All six settled stations      | 16.7 / 16.7–16.8 ms              | 16.7 / 16.7–16.8 ms               |
| Cosmic passage                | 16.7 / 16.7 ms                   | 16.7 / 16.8 ms                    |
| Cosmic web held at the finale | 16.7 / 16.7 ms                   | 16.7 / 16.7 ms                    |

These are elapsed browser animation-frame intervals. They include compositor scheduling. Hardware GPU timings, sustained phone thermals and Safari remain unmeasured. The visual pass reported no browser or asset errors. The static atlas and journal also fit 320 × 568 portrait and 760 × 360 landscape viewports.

## Reproduce the review

Follow the [local instructions](../README.md). Use **Ascend** from sea level and **Descend** to reverse. Stop between stations with a short wheel movement or touch drag. At Jupiter, change worlds and compare measurements. In Carina, switch sightlines. At the finale, reveal the structure, open the redshift study and revisit it from the journal. Repeat with reduced motion or with low power enabled. The browser suite checks the drawing buffer, controls, journal replay, reference changes and fallback after graphics-context loss.

[Science models and sources](space-science.md) · [Near-space artwork](near-space-art.md) · [Webb fields and planetary map licenses](deep-space-art.md)
