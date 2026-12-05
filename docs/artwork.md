# Scene artwork

These original environmental illustrations were generated for Beyond Zero on December 2, 2026 with the built-in OpenAI ImageGen tool. Each scene used a separate text prompt and no external reference images, stock photographs or textures. The project supplies the resulting WebP files directly. The images depict an imagined transect and are illustrative reconstructions.

## Asset record

| Path                           | Scene                               | Dimensions | Encoded bytes |
| ------------------------------ | ----------------------------------- | ---------- | ------------: |
| `public/media/surface.webp`    | Sunrise from water level            | 1672 × 941 |       121,254 |
| `public/media/atmosphere.webp` | Sunrise over a maritime cloud deck  | 1672 × 941 |        81,362 |
| `public/media/reef.webp`       | Sunlight on a shallow tropical reef | 1672 × 941 |       259,266 |

The PNG originals were encoded at native dimensions with `cwebp -m 6 -q 85`. These project-generated assets carry no upstream stock license or third-party attribution requirement. The project has not assigned them a separate public redistribution license.

## Generation prompts

### Ocean surface

> A photorealistic cinematic natural history documentary still, 16:9 wide 2K. Open tropical ocean at sunrise from a camera just above a low swell, looking east. A perfectly distant sea horizon at 49 percent of image height, a small brilliant sun disk at 68 percent width sitting just above the horizon in an amber apricot band of light. A few fine horizontal cloud ribbons, a feathery bank of cloud softly catching rose light farther right. Desaturated slate-blue and pale mauve air above and muted silver mist at the horizon. The lower half is open water: closely observed smooth stone-blue swells with tiny wind ripples, detailed but coherent overlapping masses, no surf or shore. A naturally fragmented path of molten copper and pearl reflections from the sun runs down the right third, bright edges on dark teal foreground waves. Restrained filmic exposure, quiet darker left side, sweeping depth, purposeful asymmetry and slow, hopeful mood. Single photograph. No objects, people, islands, frames, lettering, graphics, watermarks or lens flares.

### Lower atmosphere

> An original photorealistic natural history documentary still, cinematic widescreen landscape 16:9 2K. A camera about 3,000 meters above a tropical ocean at sunrise looks obliquely across a layered maritime stratocumulus deck toward a distant flat marine horizon around mid-height. Small sun to the right, soft amber light rakes across distinct tiers: dark blue-violet close cloud shoulders, finely scalloped rose and honey upper billows, soft receding apricot and lilac cloud ridges, pale blue upper sky. One substantial but delicate luminous cloud tower at center-right, open quieter cool shadow at left for editorial type. Faint gaps give hints of distant sea. Observational atmospheric perspective, tactile condensate and irregular natural formations, luminous without exaggerated saturation. Asymmetrical directional dawn light consistent with seeing sunrise from the water. Clean landscape, no aircraft, windows, contrails, people, mountains, text, graphics or lens flares.

### Sunlight zone

> An original photorealistic natural history documentary expedition still in cinematic widescreen 16:9, 2K. Camera at twelve meters depth, looking slightly upward and along a clear tropical Indo-Pacific coral reef slope under the morning sun. Open deep teal water in the left third, one luminous fan of warm cool-white daylight filtering diagonally from the upper right through a delicate rippled surface. A sculptural foreground coral bommie on the lower right with a few ochre plate corals, fine pale branching staghorns and a graceful rust-colored gorgonian sea fan, naturally spaced, retaining deep teal shade between branches. A loose, small school of slender silver fish in the middle distance above the reef around center-right, a few tiny anthias close to the coral. Receding reef silhouettes, cyan haze at depth, restrained sun caustics across textured living coral. Distinct foreground, middle and distance, warm accents measured by underwater attenuation. Broad quiet left and center water for typography, rich lower-right detail also readable in a vertical center-right crop. Wide viewpoint, naturally observed composition, no divers, gear, shipwreck, mammals, neon colors, aquarium glass, floating bubbles, text or watermarks.

### Chromis school

The local texture `public/media/chromis.webp` is a 256 × 118 pixel transparent WebP (11,124 bytes), generated with the same built-in tool and supplied under the same project asset terms. The renderer uses one texture for the school and deforms the tail of each fish in the vertex shader.

> A single living blue-green reef chromis (Chromis viridis), in exquisitely realistic underwater documentary detail, a cutout swimming straight RIGHT in full strict side profile. Natural deep oval laterally compressed silvery desaturated blue-green body, tiny scales, dark eye, translucent ray-finned dorsal fins and forked translucent tail. Neutral fins in a natural mid-swim pose, head on right, tail left, soft warm daylight from upper right, subtle cool underside, gently backlit. Whole fish centered and fully visible, no other objects, no text, no shadow, no water effects, entire background genuinely transparent with alpha. Intended for a small animated school sprite.

## Depth guides

The reef and cloud plates have original grayscale relief guides for near-field parallax. The register includes their dimensions, sizes, registration landmarks and authoring method. [Depth guide record](depth-assets.md)

## Ocean journey assets

The [pelagic register](pelagic-art.md) documents the twilight and midnight images and the transparent lanternfish. The [benthic register](benthic-art.md) covers the three registered whale-fall exposures and Challenger Deep. Both records include generation prompts, local file sizes, crop guidance, and project asset terms.

## Other assets

The shaders, interface icons, mark and synthesized ambience are original project work. The bundled typefaces are licensed under SIL Open Font License 1.1. Their copyright notices and full terms are distributed with the build. [Baskervville](../public/licenses/Baskervville-OFL.txt) · [DM Sans](../public/licenses/DM-Sans-OFL.txt) · [IBM Plex Mono](../public/licenses/IBM-Plex-Mono-OFL.txt)

## Space journey assets

The [near-space register](near-space-art.md) records the reconstructed aurora, ISS pass and lunar Earthrise, including prompts and portrait crops. The [outer-space register](deep-space-art.md) covers the Jupiter and Io reconstruction, the two observed Webb fields and the Solar System Scope texture maps. The Milky Way, galaxy groups and cosmic web use original seeded geometry. Their paths and densities are illustrative.

## Audio in the journey films

The Phase 6 films capture the app’s original stereo synthesis. The environmental textures, score and interface tap are documented in the [audio register](sound-design.md#synthesis-and-rights).

## Portfolio and sharing imagery

The sharing card uses the project's original sea-level illustration, mark and bundled typefaces. The portfolio frames and demonstration capture the running application. The [portfolio register](portfolio-media.md) lists the source frames, film credits, dimensions and embedded audio.

## Connected passage

The live passage uses original reconstructed materials. The image generator produced a white-balanced overhead patch of living Indo-Pacific substrate, a transparent terracotta gorgonian, and a grayscale overhead marine cloud field. The cloud artwork is an artistic guide to relative thickness. It has no measured water content. The reef material supplies the seabed and a tissue sample for massive colonies. The fan cutout retains its alpha on a curved mesh with anchored, current-driven motion.

| Bundled material      | Dimensions    | Application                                                |
| --------------------- | ------------- | ---------------------------------------------------------- |
| `reef-substrate.webp` | 1,152 × 1,152 | Reef-floor albedo, coral tissue detail and submerged shelf |
| `sea-fan.webp`        | 768 × 768     | Masked sea-fan surface                                     |
| `cloud-coverage.webp` | 1,024 × 1,024 | Authoring guide for the cloud density volume               |

All three materials are project-generated and use no third-party photographs. The wind-slope map and three-dimensional turbulence atlas are seeded procedural data. The marine-bank atlas bakes this coverage guide, three-dimensional lobes and oblique sunlight into the density field used at every viewing angle. Only the baked bank and turbulence atlas are loaded for clouds at runtime. The directed wave spectrum, coral meshes, anemones and swimming fish are also original project work. The still renderer retains the earlier shallow-station illustrations. [Passage captures](connected-passage.md)

### Abyssal and trench materials

| Bundled material     | Dimensions    | Subject and use                                                                                                                                           |
| -------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trench-silt.webp`   | 1,024 × 1,024 | Overhead diffuse reconstruction of fine grey sediment with scattered mineral fragments. Blended at two scales on the abyssal terrace and trench floor.    |
| `trench-basalt.webp` | 1,024 × 1,024 | Overhead diffuse reconstruction of fractured marine basalt with silt along the joints. Sampled in three planes on escarpments and applied to loose talus. |

Both textures were generated for this project using OpenAI image generation. They contain no third-party photography or survey imagery. The terrain, specimens, fish photophores, particulate matter and staged whale remains are original procedural artwork. The descent stills and film in the passage review capture the running WebGL renderer.

The connected ascent reuses the [Solar System Scope maps and credits](deep-space-art.md) on spatial bodies. The lunar relief map was generated locally from seeded crater bowls, raised rims and broad terrain variation. The limb mesh and impact details use this original reconstruction. Three weighted tangent charts keep the small crater relief continuous around the sphere. The spacecraft models, nebula volume and cloud fields are original procedural work. The captured flight uses the live renderer.
