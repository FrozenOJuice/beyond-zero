# Interactive field studies

The instruments sample a selected wind speed, altitude or optical path. The journey's elevation readout always belongs to the camera. Review date: December 2, 2026.

The [ocean field references](ocean-science.md) cover the four deeper studies, including the comparative organisms and the evidence behind the whale-fall time intervals.

## Wind and swell

The wind probe varies local short-wave roughness from calm to 12 m/s. An incoming swell with an illustrative 10 s crest-to-crest period continues across the view. A wave buoy can distinguish higher-period swell generated outside the local wind field from shorter-period wind sea. The selected swell period is held constant to isolate the effect of local wind. [NOAA National Data Buoy Center, wave observations](https://www.ndbc.noaa.gov/waveobs.shtml)

The 0–1 roughness control is proportional to the selected wind speed. It has no physical unit. Predicting actual wave heights would also require wind duration, fetch, water depth and the incoming wave spectrum. [NOAA National Ocean Service, waves](https://oceanservice.noaa.gov/education/tutorial_currents/03coastal1.html)

## Atmospheric sounding

The probe covers 0–3,000 m above mean sea level. Its dry-air reference profile follows the lowest layer of the U.S. Standard Atmosphere. Geometric height is converted to geopotential height using an effective Earth radius of 6,356,766 m. Temperature declines by 6.5 K per geopotential kilometer from a sea-level reference of 288.15 K. Pressure in hPa is `1013.25 × (T / 288.15)^5.25588`, where `T` is in kelvin. At 3,000 m this gives approximately −4.5 °C and 701 hPa. [U.S. Standard Atmosphere, 1976](https://ntrs.nasa.gov/citations/19770009539) · [NASA implementation and constants, Appendix A](https://ntrs.nasa.gov/api/citations/20050207438/downloads/20050207438.pdf#page=39)

Density in kg/m³ follows the dry-air gas law, pressure in pascals divided by 287.05 times temperature in kelvin. One cubic meter holds about 1.225 kg of air at sea level and 0.909 kg at 3,000 m.

The example cloud begins at 600 m and ends at 1,200 m. These are authored boundaries for the pictured deck. The layer names describe the probe's position relative to that deck, all within the troposphere. Real temperature and pressure vary with weather, and cloud boundaries depend on moisture, mixing and local conditions. Marine stratocumulus commonly forms below about 1,800 m. [NOAA NESDIS, marine stratocumulus](https://www.nesdis.noaa.gov/our-environment/clouds/marine-stratocumulus-clouds)

## Underwater spectrum

Three monochromatic beams enter pure water with equal intensity. The study isolates absorption along a single downward path of length `z` meters. Beer–Lambert transmission is `exp(−a × z)` for absorption coefficient `a` in inverse meters. The readout expresses each band's remaining intensity relative to its own surface intensity. The coefficients are from the published erratum to NASA’s ocean optics protocols, Table 1.1, using the pure-water absorption measurements of Pope and Fry. [NASA Ocean Optics Protocols, vol. IV, Table 1.1](https://oceandata.sci.gsfc.nasa.gov/files/resources/docs/technical/volivch1err1.pdf#page=3) · [Pope and Fry, 1997](https://doi.org/10.1364/AO.36.008710)

| Band  | Wavelength |  Absorption | Remaining at 12 m |
| ----- | ---------: | ----------: | ----------------: |
| Red   |     650 nm |   0.340 m⁻¹ |              1.7% |
| Green |     550 nm |  0.0565 m⁻¹ |             50.8% |
| Blue  |     450 nm | 0.00922 m⁻¹ |             89.5% |

Scattering, plankton, dissolved material, surface angle and the return path from a reflecting subject all affect real reef colors. The percentages describe the controlled absorption experiment. The illustrated reef has its own artistic exposure and lighting. [NOAA National Ocean Service, ocean color](https://oceanservice.noaa.gov/facts/oceanblue.html)

## Space instruments

The polar study varies relative precipitation. The circular-orbit study uses altitude above Earth's mean surface. The phase study follows lunar age through a synodic month. The planet atlas keeps the journey at Jupiter while its comparison bars use a shared linear scale for one selected quantity. Initial stellar mass selects an illustrative single-star track. Cosmological redshift controls a rest-frame wavelength comparison and two independent integrations for distance and lookback time. Each instrument preserves keyboard and still-image operation. [Models, units and sources](space-science.md)
