# Phase 2B visual review

The production build was captured in Chromium with WebGL2 on an Apple M1 using ANGLE Metal. Desktop frames are 1440 × 900. Portrait frames are 412 × 839 with Pixel 7 touch emulation. Both used a device scale factor of one, standard motion and the original local artwork. The live canvas remained mounted through the final sequences.

## Recordings

| Recording                                           | Duration | What to look for                                                                                                                                         |
| --------------------------------------------------- | -------: | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Reversible journey](recordings/travel.mp4)         |     20 s | Watch the waterline rise, recede and rise again. The reef resolves through haze. On ascent, near vapor crosses the horizon before the cloud tops emerge. |
| [Three field studies](recordings/field-studies.mp4) |     17 s | Compare wind chop against the long swell, move the sounding probe through the deck, and lower the spectral probe before opening its source.              |
| [Mobile interaction](recordings/mobile.mp4)         |      9 s | Open the journey map, travel directly to the reef, sample the lens by touch, then hide and restore the interface.                                        |

## Captured views

| View                         | Desktop                                                      | Mobile                                                      |
| ---------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------- |
| Earth's surface              | [Sunrise](screenshots/desktop-surface.jpg)                   | [Sunrise](screenshots/mobile-surface.jpg)                   |
| Entering the marine cloud    | [Cloud entrance](screenshots/desktop-ascent.jpg)             | [Cloud entrance](screenshots/mobile-ascent.jpg)             |
| Emerging above the deck      | [Cloud break](screenshots/desktop-cloudbreak.jpg)            | [Cloud break](screenshots/mobile-cloudbreak.jpg)            |
| Lower atmosphere at +3,000 m | [Cloud sea](screenshots/desktop-atmosphere.jpg)              | [Cloud sea](screenshots/mobile-atmosphere.jpg)              |
| Crossing the waterline       | [Waterline](screenshots/desktop-waterline.jpg)               | [Waterline](screenshots/mobile-waterline.jpg)               |
| Underwater reef at −12 m     | [Sunlit reef](screenshots/desktop-reef.jpg)                  | [Sunlit reef](screenshots/mobile-reef.jpg)                  |
| Local wind at 12 m/s         | [Wave trace](screenshots/desktop-wind.jpg)                   | [Wave trace](screenshots/mobile-wind.jpg)                   |
| Sounding at 3,000 m          | [Temperature and pressure](screenshots/desktop-sounding.jpg) | [Temperature and pressure](screenshots/mobile-sounding.jpg) |
| Light path at 12 m           | [Three wavelengths](screenshots/desktop-spectrum.jpg)        | [Three wavelengths](screenshots/mobile-spectrum.jpg)        |
| Destination selection        | [Vertical map](screenshots/desktop-map.jpg)                  | [Vertical map](screenshots/mobile-map.jpg)                  |
| Unobstructed view            | [Reef](screenshots/desktop-unobstructed.jpg)                 | [Reef](screenshots/mobile-unobstructed.jpg)                 |

## Changes made during review

The previous scenes carried their strongest depth cues in the original illustrations. During ascent, blending the distant views moved the whole sky together. The revised camera passes through a bounded cloud bank whose near and far samples change at different rates. The first recording still showed large foreground waves at hundreds of meters and a uniformly pale cloud entrance. Compressing the projected sea toward the horizon and varying the bank's thickness and lighting gave the observer clearer cues on entry and exit.

The first underwater capture showed sharply recognizable coral immediately under the crossing wave. The revised near-surface view introduces the reef through water-column haze, changes its apparent scale on approach and adds a thin reflected sky along the refracted waterline. Fish headings, suspended particles and crest lighting follow independent motions.

On a portrait crop, the wind marker originally landed in the sky. It now sits on the water. The map has a darker local background across the bright cloud deck. The sounding identifies the sampled cloud band and avoids duplicate labels at either end of the scale. A separate 844 × 390 landscape check put the toolbar 103 pixels below the viewport in the first layout. The compact landscape rules now keep it at the bottom of the viewport and make long studies scroll internally. The toolbar also fit a 320 × 568 portrait window.

## Performance and access

For each destination, browser animation-frame intervals were sampled over 1.1 seconds after settling. The median interval was 16.7 ms in all six hardware-rendered samples. The 95th percentile was 16.7–16.8 ms. Desktop and portrait canvas widths were 1,440 and 412 pixels respectively. The captures reported no browser exceptions or console errors. These are short browser-frame observations on the same Mac GPU. Phone thermal behavior, sustained GPU timings and mobile Safari still need physical-device review.

An initial full-resolution desktop run on SwiftShader measured a 133 ms median at the surface and later dropped to still imagery. Recognized software rasterizers now start at a smaller live pixel budget. A repeat at a 1,440-pixel viewport confirmed a 633-pixel drawing buffer and arrival at +3,000 m after the normal travel interval. Adaptive quality can retain motion at a reduced resolution or retire it if the frame budget is still exhausted. Manual low power, reduced motion and missing WebGL retain the controls and the data visualizations.

The production browser suite separately checks live drawing-buffer pixels, reversible navigation, scroll and touch, journal persistence and sources, the three probe readouts, reduced motion, keyboard focus and recall of a faded introduction. Follow the [local review instructions](../README.md#local-review) to try the same route.
