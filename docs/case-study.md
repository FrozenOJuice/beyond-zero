# Building a reversible science documentary

Beyond Zero starts with a swell under the camera. Follow that water past the living reef to Challenger Deep, or climb through the same cloud bank into orbit and out to a survey of cosmic structure. The local rebuild grew out of a specific problem with the published documentary. The earlier scenes conveyed individual places well. Interpolating between framed images made travel feel like turning pages. The current passage gives the visitor room to look around, reverse and recognize the same terrain or planetary limb on the return. [Current screenshots and film](portfolio-media.md)

## Camera motion and measurement

Wheel, keys, touch and on-screen controls feed a reversible flight state with bounded thrust and deceleration. The route curves across the reef, follows a ridge and passes between trench walls. In space the approach and departure curves give the camera time to frame the ISS, swing around the Moon and turn toward the next planet. Drag offsets can be held while stationary and recenter gradually during travel. Area selection uses the same continuous route, with instant selection available in reduced motion. The scene keeps moving after the visitor stops.

Three quantities are independent. Travel position sets the pace and direction. Camera coordinates lay out a compressed world, with large positions rebased into local coordinates before GPU submission. A separate chart supplies altitude, depth, distance and reference point. The named datum changes as the visitor moves from mean sea level to Earth's center, the Sun and the cosmological survey. Scientific probes have their own variables. [Connected architecture](architecture.md) · [Ocean and space route reviews](connected-passage.md) · [Ascent review](connected-ascent.md)

## Rendering an atmosphere and an ocean in the same view

A GLSL water surface uses moving wave components, Fresnel reflection, refracted rays and colour attenuation to mark the waterline. The cloud pass integrates world-space density according to the viewing direction and clips against the water. A second scene supplies habitat geometry to the same view. Reef fish, marine snow, the reconstructed whale fall and amphipods inhabit the bathymetry. A worker produces local terrain tiles and the renderer releases tiles that leave its window.

Earth's sphere and atmospheric limb are sampled from the flight view. Near orbit uses a dedicated day map and filtered regional surface detail. The Moon's relief blends three surface projections to keep craters legible across the close pass. Foreground station geometry, textured planetary volumes and Saturn's rings share the route's local coordinates. A depth-tested star field and drifting dust sit behind the interstellar companion. A seeded star and galaxy population turns the retreat from the Milky Way into a spatial pullback. Compressing the encounter geometry is how the passage can show objects at useful angular sizes within one visit. [Ocean art and sources](artwork.md) · [Space assets and reconstruction](deep-space-art.md)

## Instruments, evidence and access

Thirteen field studies answer focused questions with ranges, presets and measured or modeled readouts. At the reef, transmission bars show the result for different wavelengths along the same path. The abyss instrument changes the food resources available to a reconstructed whale-fall community. The final instrument separates light travel time and present cosmological distance. The journal indexes every place, distinguishes observations and models from artistic reconstruction, and can replay a study at its stop. Its optional reading history uses the original stable IDs.

The distance instrument, navigation, journal and studies are HTML. Keyboard travel, native dialog focus, touch gestures and reduced motion are available from the same entry. The renderer can fail while the instruments and journal remain usable. Ocean audio and the composed space track are independently opt-in. [Study models and source audit](discovery-science-audit.md) · [Sound design and rights](sound-design.md)

## Measuring performance

The entry delivers reading and controls independently of the graphics runtime. Three.js core and WebGL modules are separate, with the deeper habitat and space renderer loaded on approach. Render scale adapts to pixel count and measured frame delivery, while terrain generation and selected habitat setup can yield between frames. The reef releases geometry buffers when its shelf leaves the viewable route, while a small fan texture remains resident for the return. In the refined Chromium profile on Apple M1, all 1,586 page frame intervals from Challenger Deep to the waterline were at or under 16.8 ms. An earlier targeted return showed an 83 ms interval near a reef texture upload. The original 367 ms audit event did not recur. Physical-device thermals and GPU memory in bytes need separate measurements. [Measurements and verification limits](portfolio-refinement-2026-12-05.md)

The public v1.0.0 deployment documents the earlier authored documentary. The gallery and measurements here describe the current local rebuild. [Release archive](release-v1.md)
