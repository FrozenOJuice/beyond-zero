import {
  spaceEnvironments as stations,
  AU_METERS,
  EARTH_RADIUS_METERS,
  LIGHT_YEAR_METERS,
} from './space'
import { spaceScale } from '../journey/spaceScale'

const passage = (
  station: number,
  title: string,
  region: string,
  description: string,
) => ({ ...stations[station]!, title, region, description })
const stratosphere = passage(
  0,
  'Above the weather',
  'Stratosphere',
  'The cloud deck spreads below. Thin, stable air turns the blue horizon into a narrow band.',
)
const meteors = passage(
  0,
  'Meteor country',
  'Mesosphere',
  'A grain of interplanetary material races into the air. Its brief luminous trail marks the passage through the upper atmosphere.',
)
const exosphere = passage(
  1,
  'The outer air',
  'Exosphere',
  'Beyond the station, the outermost atmosphere thins into space. Some particles escape Earth, while others fall back.',
)
const transfer = passage(
  2,
  'Lunar approach',
  'Earth–Moon system',
  'Earth recedes. The Moon’s horizon resolves into overlapping craters, ridges and deep shadow.',
)
const innerSolar = passage(
  3,
  'Beyond the Moon',
  'Heliocentric passage',
  'The lunar horizon slips away. Sunlight weakens as the route crosses the inner solar system and turns toward Jupiter.',
)
const heliopause = passage(
  4,
  'Beyond the solar wind',
  'Heliopause · Illustrative crossing',
  'The solar wind gives way to the interstellar medium. Comets much farther out still orbit the Sun.',
)
const saturn = passage(
  3,
  'The ring plane',
  'Solar system · Saturn encounter',
  'Countless icy particles orbit Saturn in thin bands. The planet casts a shadow across the far side of its rings.',
)
const trappist = passage(
  4,
  'Seven small worlds',
  'TRAPPIST-1 system',
  'Around a cool red star, seven planets crowd into close orbits. The fourth, TRAPPIST-1 e, circles its star in about six days.',
)
const outerPlanets = passage(
  3,
  'Outer orbits',
  'Outer solar system',
  'Neptune’s orbit lies roughly thirty astronomical units from the Sun. The solar wind continues far beyond the planets.',
)
const icyCloud = passage(
  4,
  'Distant comets',
  'Inferred Oort cloud',
  'Across thousands of astronomical units, widely separated icy bodies trace the outer reaches of the Sun’s gravitational family.',
)
const nearby = passage(
  4,
  'A neighboring sun',
  'Proxima Centauri system',
  'Our nearest stellar neighbor is a red dwarf. Proxima b circles it in about eleven days. Its surface remains unknown.',
)
const milky = passage(
  5,
  'Our home galaxy',
  'Milky Way · External reconstruction',
  'From outside, the stars of our spiral galaxy blend into a disk. Dust outlines the arms around its bright central bar.',
)
const group = passage(
  5,
  'Island galaxies',
  'Local Group',
  'Andromeda and the Milky Way share a neighborhood with dozens of smaller galaxies.',
)
const cluster = passage(
  5,
  'The Virgo cluster',
  'Nearby galaxy clusters',
  'Beyond the Local Group, gravity gathers galaxies into clusters. Virgo is roughly 54 million light-years from Earth.',
)
export function spacePassage(p: number) {
  const { meters } = spaceScale(p)
  if (p > 1 && p < 2 && meters < 12000) return undefined
  if (p > 1 && p < 2 && meters < 50000) return stratosphere
  if (p > 1 && p < 2 && meters < 88000) return meteors
  if (
    p > 3 &&
    p < 4 &&
    meters - EARTH_RADIUS_METERS > 600000 &&
    meters - EARTH_RADIUS_METERS < 1e7
  )
    return exosphere
  if (p > 3.1 && p < 3.92) return transfer
  if (p > 4.14 && p < 4.82) return innerSolar
  if (p > 5.04 && p < 6) {
    if (p < 5.26) return saturn
    if (meters / AU_METERS <= 80) return outerPlanets
    if (meters / AU_METERS > 80 && meters / AU_METERS < 2000) return heliopause
    if (meters / AU_METERS >= 2000 && meters / LIGHT_YEAR_METERS < 2)
      return icyCloud
    if (meters / LIGHT_YEAR_METERS >= 2 && meters / LIGHT_YEAR_METERS < 180)
      return p < 5.7 ? nearby : trappist
  }
  if (p > 6.05 && p < 6.94) {
    if (meters / LIGHT_YEAR_METERS < 9e5) return milky
    if (meters / LIGHT_YEAR_METERS < 2e7) return group
    if (meters / LIGHT_YEAR_METERS < 3.5e8) return cluster
  }
}
