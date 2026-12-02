# Discovery experience review

Reviewed the thirteen instruments in the production build on December 2, 2026, using desktop Chromium at 1440 × 900 and touch-emulated Pixel 7 Chromium at 412 × 839. The captures show live graphics. The regression suite separately exercises reduced motion, still rendering, keyboard travel, local history and graphics-context loss.

| Study or view                    | Desktop                                                     | Portrait                                                    |
| -------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| Wind and incoming swell          | [Desktop](screenshots/discovery/desktop-surface.jpg)        | [Portrait](screenshots/discovery/mobile-surface.jpg)        |
| Selective absorption on the reef | [Desktop](screenshots/discovery/desktop-reef.jpg)           | [Portrait](screenshots/discovery/mobile-reef.jpg)           |
| Daily vertical migration         | [Desktop](screenshots/discovery/desktop-twilight.jpg)       | [Portrait](screenshots/discovery/mobile-twilight.jpg)       |
| Biological light and a decoy     | [Desktop](screenshots/discovery/desktop-midnight.jpg)       | [Portrait](screenshots/discovery/mobile-midnight.jpg)       |
| Whale-fall succession            | [Desktop](screenshots/discovery/desktop-abyss.jpg)          | [Portrait](screenshots/discovery/mobile-abyss.jpg)          |
| Pressure at Challenger Deep      | [Desktop](screenshots/discovery/desktop-hadal.jpg)          | [Portrait](screenshots/discovery/mobile-hadal.jpg)          |
| Cloud-deck sounding              | [Desktop](screenshots/discovery/desktop-air.jpg)            | [Portrait](screenshots/discovery/mobile-air.jpg)            |
| Polar particle precipitation     | [Desktop](screenshots/discovery/desktop-upper.jpg)          | [Portrait](screenshots/discovery/mobile-upper.jpg)          |
| Weather-satellite orbit          | [Desktop](screenshots/discovery/desktop-orbit.jpg)          | [Portrait](screenshots/discovery/mobile-orbit.jpg)          |
| Lunar phase geometry             | [Desktop](screenshots/discovery/desktop-moon.jpg)           | [Portrait](screenshots/discovery/mobile-moon.jpg)           |
| Saturn compared with Earth       | [Desktop](screenshots/discovery/desktop-solar.jpg)          | [Portrait](screenshots/discovery/mobile-solar.jpg)          |
| Stellar mass and fate            | [Desktop](screenshots/discovery/desktop-stellar.jpg)        | [Portrait](screenshots/discovery/mobile-stellar.jpg)        |
| Redshift and lookback time       | [Desktop](screenshots/discovery/desktop-cosmos.jpg)         | [Portrait](screenshots/discovery/mobile-cosmos.jpg)         |
| Index by place                   | [Desktop](screenshots/discovery/desktop-journal.jpg)        | [Portrait](screenshots/discovery/mobile-journal.jpg)        |
| Evidence for the reef study      | [Desktop](screenshots/discovery/desktop-evidence.jpg)       | [Portrait](screenshots/discovery/mobile-evidence.jpg)       |
| Arrival at Challenger Deep       | [Desktop](screenshots/discovery/desktop-hadal-arrival.jpg)  | [Portrait](screenshots/discovery/mobile-hadal-arrival.jpg)  |
| Arrival at the cosmic frontier   | [Desktop](screenshots/discovery/desktop-cosmos-arrival.jpg) | [Portrait](screenshots/discovery/mobile-cosmos-arrival.jpg) |

## What changed during review

- The original journal depended on having opened a note. The place index now works at sea level on a first visit. A place preview leads to its notes or directly to its scene. Visitors with reading history can reopen a note after a reload.
- The original reef lens tinted its whole aperture. The split lens keeps the reference beside the filtered view as fish cross it. The first portrait pass placed its caption behind the instrument. Moving the caption above the aperture leaves both halves readable.
- The aurora and lunar terrain sat behind their instruments in portrait. Reframing the near-space view while its study is open leaves the subject above the card. The Moon can be moved directly in its orbit, and its four presets have separate touch targets.
- The sounding can be moved in the cloud scene itself. The study reports temperature, pressure and density at the same sample. The optional deep-water readout and the trench probe distinguish the camera depth from the depth the visitor chooses.
- The trench and cosmic arrivals put a return to the horizon and an invitation to the opposite branch beside the final reading. Recall the introduction to bring those choices back after it fades.

## Repeat the review

1. Open the journal at sea level. In **By place**, choose an unvisited environment, read a note and follow **Visit** to its scene. Reopen the journal and use **Reading history** to find the note.
2. At the reef, lower the probe to 12 m and compare the two halves of the lens. Open **Journal & source**, inspect the corrected NASA table, and return to the study. The probe stays at 12 m.
3. In the clouds, drag the vertical sampler or operate either range with a keyboard. At the Moon, drag the marker through a half turn and compare with **Full**. In the midnight zone, release the worm’s decoy and return it to the resting state.
4. Inspect both arrivals, take their onward routes and use **Home** to return. Repeat in reduced motion. Narrow checks used 320 × 568 portrait and 760 × 360 landscape viewports and exercised study controls and source dialogs.

[Models, numerical checks and sources for each study](discovery-science-audit.md) · [Local setup and verification commands](../README.md)

## Verification results

All 41 unit tests and 42 desktop and touch browser cases passed. The additional interaction pass opened each of the thirteen studies and its source note in both input profiles. It exercised all three light signals and their resting states, the whale-fall stages, the four principal Moon phases, the three satellite presets, and all nine worlds across the three comparison scales. The live gallery passes reported no browser errors. Device testing used Chromium emulation; physical phones and Safari were outside this review.
