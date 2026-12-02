# Building a reversible science documentary

At sea level a wheel movement can begin either a dive or an ascent. At the other ends of the route, the visitor is looking at sediment eleven kilometres underwater or galaxies whose light has travelled for billions of years. The central design problem was to make that range navigable while keeping the instruments honest.

## One route, three coordinate systems

The journey store holds the intended destination and the current optical position. An input interrupts the active tween and continues from the current frame. Scroll and touch can stop between stations. Reduced motion sets the requested position immediately. The science sampler separately converts position into metres, kilometres, AU or light-years. It names the reference when the camera changes from sea level to Earth’s centre, the Sun and a cosmological survey. GPU shaders receive small station-relative offsets. A visitor can reverse a passage and recover the same measurement without asking the GPU to position a camera billions of light-years from its origin. [Journey architecture](architecture.md)

## Constructing depth

The waterline bends the views above and below the lens. The cloud shader integrates light through drifting density, and relief maps give near banks and coral greater parallax. At Challenger Deep the camera banks around a near escarpment and the survey beam narrows onto sediment. In space, textured globes and a bounded population of stars, clusters and filaments carry the camera between registered telescope fields. The limited optical path makes these layered compositions practical on a phone. It also leaves the observed geometry of Webb’s images intact. [Visual reviews](cinematography-review.md) · [Asset register](artwork.md)

## An instrument for each question

The reef study lets visitors vary the path of three wavelengths through water. At the final stop, changing redshift changes both light travel time and present-day distance. The science models power the figures and their text readouts. Opening a source preserves the active sample. The journal distinguishes surveys and instrument observations from calculations and artistic reconstructions. [Thirteen-study audit](discovery-science-audit.md)

## Making the same content reachable

The toolbar opens one map across screen sizes. A native dialog manages reading and destination selection. The interface exposes measurements, range inputs, alternatives to dragging and source notes as HTML. A lost graphics context transfers the current study to still imagery. Visitors can retry the renderer from settings. Audio is optional throughout, and the musical accompaniment beyond the atmosphere has its own switch. [Accessibility review](accessibility-review.md)

## Following a frame-time spike

Earlier reviews measured roughly 16.7 ms between frames at rest. That number hid stalls during travel and a resource leak. Counting WebGL allocations at sea level after repeated full circuits showed particle buffers accumulating. Giving the geometry ownership of its attributes through disposal returned those counts to baseline. Interrupting a later JavaScript download exposed a separate failure in the journal. The release keeps all thirteen study controls and the journal in its entry, uses the compact Zod validator and loads the graphics runtime separately at Three.js’s core and WebGL module boundaries. The adaptive renderer can still lower resolution or use static imagery. The benchmark reports tail latencies, missed refresh opportunities, memory and test hardware alongside its median. [Measurements and reproducer](performance.md)

## Production results

At release the largest JavaScript file was 414 kB minified, down from a 961 kB graphics chunk. A fresh live visit requested one scene image. After three complete ocean-and-space circuits in each of two Chromium viewports, the surface retained four GPU buffers, six textures and one shader program on every return. Both terminal arrivals measured 16.8 ms at the 99th percentile on the test Mac. Rapid desktop travel still produced a 383 ms frame. These local measurements describe frame delivery on an Apple M1. Physical phone thermals and spoken screen-reader behavior remain open checks. [Performance evidence](performance.md) · [Explore the live documentary](https://beyond-zero-lyart.vercel.app/) · [Deployment report](release-v1.md)
