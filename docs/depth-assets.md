# Scene depth guides

The renderer can reconstruct small viewpoint changes from two registered, single-value guides. Pale surfaces sit nearer the camera. Dark surfaces sit farther away. The values express artistic depth ordering for parallax and occlusion. Scientific elevation comes from the journey sampler.

| Guide                                           | Source plate                                        | Dimensions |  Bytes |
| ----------------------------------------------- | --------------------------------------------------- | ---------- | -----: |
| [Reef depth](../public/media/reef-depth.webp)   | [Sunlit reef](../public/media/reef.webp)            | 576 × 324  | 35,656 |
| [Cloud depth](../public/media/cloud-depth.webp) | [Atmospheric deck](../public/media/atmosphere.webp) | 576 × 324  | 10,242 |

**Registration.** Both guides cover the entire original plate. Sample the red channel as linear data with the plate's source UV, including its crop and orientation. Apply displacement after sampling the guide. The WebP channels contain equal intensities and carry no alpha. The renderer can use its existing view-ray intersection for surface water, whose distance changes continuously with the angle below the horizon.

**Reef authoring.** The tracings separate the receding reef slope, the branching coral in the lower right and the sea fan against bright water. The ratio of red to green or blue in the original illustration helps retain openings between branches. Softened transitions and a low-pass filter limit unstable offsets at individual polyps.

**Cloud authoring.** A traced summit silhouette lifts the right-hand tower forward from the distant sky. A second traced cloud shoulder overlaps the middle deck, with perspective and local lighting supplying gentler relief within the bank. The summit's depth merges gradually into the surrounding deck at its base.

These normalized landmarks use an image origin at the top left. Shader UVs with an origin at the bottom left use `1 − y`.

| Subject               | Image x | Image y | Approximate weight |
| --------------------- | ------: | ------: | -----------------: |
| Open water            |    0.18 |    0.48 |               0.07 |
| Receding reef         |    0.45 |    0.69 |               0.23 |
| Near branching coral  |    0.69 |    0.61 |               0.65 |
| Sea fan               |    0.91 |    0.31 |               0.75 |
| Plate coral           |    0.89 |    0.80 |               0.84 |
| High sky              |    0.15 |    0.36 |               0.02 |
| Lit cloud tower       |    0.65 |    0.24 |               0.30 |
| Near cloud shoulder   |    0.15 |    0.82 |               0.69 |
| Foreground cloud bank |    0.72 |    0.92 |               0.87 |

The guides were authored for Beyond Zero from its existing original illustrations. The same project asset terms apply. [Artwork provenance](artwork.md)
