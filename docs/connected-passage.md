# The connected ocean passage

The development build opens 1.5 m above mean sea level. The camera travels from the shallow reef through the swell and a marine cloud bank to roughly one kilometre above the ocean. The published v1.0.0 documentary and its acceptance reports describe the earlier thirteen-stop experience.

[Watch the ascent, dive and reversal with the ocean soundscape](recordings/connected-passage.mp4)

| Surface                                                                                       | Lower atmosphere                                                               |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| ![Light from the rising sun reflected in a moving swell](screenshots/passage/surface.jpg)     | ![The ocean viewed through the cloud bank](screenshots/passage/atmosphere.jpg) |
| **Descent**                                                                                   | **Reef**                                                                       |
| ![A passing wave splits the sky above from the reef below](screenshots/passage/waterline.jpg) | ![Schools of chromis over the reef floor](screenshots/passage/reef.jpg)        |

[Watch the earlier fixed-camera comparison](recordings/vertical-views.mp4). The five shots look down on cloud tops at +1,033 m, straight up at cloud bases and down at moving water at +124 m, then across the reef at −7.8 m and −13 m.

[Cloud tops](screenshots/passage/cloud-top.jpg) · [Cloud bases](screenshots/passage/cloud-base.jpg) · [Water from above](screenshots/passage/water-above.jpg) · [Reef overlook](screenshots/passage/reef-overlook.jpg)

[Look up through the water](screenshots/passage/looking-up.jpg) · [Portrait reef view](screenshots/passage/mobile.jpg)

The input loop integrates thrust and drag independently of ambient time. A signed travel coordinate maps continuously to metres. The camera banks its view toward the direction of travel, adds small buoyant movements and accepts independent pointer yaw and pitch. The indicator reports elevation relative to mean sea level. Wave crests can pass the lens at a positive reading.

The renderer tests each view ray against a moving wave field. Above water it combines reflected sky and a distorted view of the reef. Below water the normal reverses, revealing the refracted sky window or internal reflection. Distance changes the water tint. The same camera renders the cloud volume, seafloor and offscreen reef geometry. Fish orbit in world coordinates. The retained synthesized audio graph follows the camera’s clearance above the local swell.

All viewing angles sample the same three-dimensional cloud density and sunlight. An offline coverage guide locates the bank. Rounded lobes at two scales break up its surface, and drifting turbulence erodes its edges. The previous renderer blended in a projected overhead image as the camera rose or tilted, which made the same formation turn from puffy to wispy around +575 m. [Compare the same view at +575 m](screenshots/passage/cloud-shape.jpg) or [watch the ascent and reversal through that height](recordings/cloud-bank.mp4).

At +145 m the camera enters the empty margin of the cloud volume. Looking down from there previously projected the cloud base behind the viewer onto the ocean. The renderer integrates only the part of the cloud volume in front of the camera. A browser regression compares adjacent downward views across +145 m and upward views across the upper margin at +565 m. [Before and after at +145 m](screenshots/passage/cloud-boundary.jpg)

A 192 × 192 offscreen pass evaluates 48 directional gravity-wave components at their individual dispersion rates. The main shader combines slopes at multiple scales. Breaking crests appear and dissipate locally while refraction moves over a fixed shelf. The swell immediately around the lens still determines which rays are above and below water.

The reef is a continuous relief mesh with textured substrate, sand pockets and three-dimensional colonies. Branch tips grow out of curved limbs. Sea fans and anemones flex in the current. Orange anthias hover near coral shelters while chromis cross the water column. Both schools have modeled bodies and animated tails visible from above. Reef geometry and its shallow-water optical image share a substrate texture. The underwater optics and animal behavior are illustrative.

Use the README commands to run the project and verify the production build. The current browser suites exercise the connected passage. Set BZ_RELEASE_V1=1 together with BZ_ACCEPTANCE_ORIGIN pointing to the published documentary to exercise the archived thirteen-stop browser suites.

The recording follows one continuous browser session from the swell into the lower atmosphere, down through the moving waterline, across the reef and back into the air. It includes the synthesized stereo mix. A separate portrait capture used touchscreen gesture emulation to descend into the reef. Desktop Chromium, tablet-sized Firefox and phone-sized WebKit exercised reversal, still imagery, instrument controls and recovery after forced WebGL context loss. Physical-device feel remains unverified.

## Earlier rendering review

[Sea level and the cloud deck before (left) and after (right) the rendering changes](screenshots/passage/render-comparison.jpg)

The December review revisited the moving surface, the 1,033 m lookout and the reef using desktop Chromium on Apple M1 graphics. The viewport was 1,440 × 780 CSS pixels with an emulated device pixel ratio of 2. Run `node scripts/profile-passage.mjs` with the local passage open on port 5173 to repeat the measurement. Each row reports a 3.6-second animation-frame sample after a 1.6-second settling period, using the same local development server and controls in both runs.

| View                 | Previous median / 95th percentile | Revised median / 95th percentile | Frames over 25 ms, previous → revised |
| -------------------- | --------------------------------- | -------------------------------- | ------------------------------------- |
| Sea level            | 16.7 / 33.4 ms                    | 16.7 / 16.7 ms                   | 62/155 → 0/217                        |
| Above the cloud bank | 33.3 / 33.4 ms                    | 16.7 / 16.7 ms                   | 98/117 → 0/216                        |
| Reef                 | 16.7 / 16.7 ms                    | 16.7 / 16.8 ms                   | 1/214 → 0/216                         |

The revised drawing buffer measured 1,745 × 945 in all three samples. The previous renderer sampled at 1,440 × 780 at the surface and reef and 1,123 × 608 above the bank. Browser animation intervals include scheduling and display pacing. Physical phone performance and sustained thermal load remain unmeasured.

## Vertical-view performance review

With the wave spectrum, revised cloud bank and living reef enabled, Chromium on Apple M1 delivered 95th-percentile frame intervals of 16.7 ms at sea level, 16.7 ms above the cloud bank and 16.8 ms in the reef. Each view produced 216 intervals over 3.6 seconds at a 1,745 × 945 drawing buffer. None exceeded 25 ms. These stationary desktop samples exclude startup and do not establish sustained mobile performance.

After removing the overhead projection, the same desktop profile recorded 16.8 ms at the 95th percentile in all three views, with zero intervals over 25 ms in 216 samples per view. The cloud review film travels from +505 m to +608 m, tilts the camera and returns to +505 m.

The current marine-bank lighting and density atlas, turbulence atlas and wind-slope texture can be regenerated with FFmpeg on the authoring machine and `node scripts/bake-passage-textures.mjs`. The [artwork register](artwork.md) documents the cloud coverage, substrate and sea-fan materials.
