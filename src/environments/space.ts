import {
  AU_KM,
  LY_KM,
  EARTH_RADIUS_KM,
  MOON_DISTANCE_KM,
} from '../discovery/spaceModels'

// Camera anchors are small dimensionless numbers. Physical values feed labels only.
export const AU_METERS = AU_KM * 1000
export const LIGHT_YEAR_METERS = LY_KM * 1000
export const EARTH_RADIUS_METERS = EARTH_RADIUS_KM * 1000

export const spaceEnvironments = [
  {
    id: 'upper',
    anchor: 2,
    meters: 150000,
    title: 'Upper atmosphere',
    region: 'Thermosphere · Polar twilight',
    description:
      'Along the curve of Earth, oxygen glows in a thin green curtain. Charged particles rain into the air above the magnetic poles.',
    focus: 0.66,
    image: '/media/upper-sky.webp',
  },
  {
    id: 'orbit',
    anchor: 3,
    meters: 420000,
    title: 'Earth orbit',
    region: 'Low Earth orbit',
    description:
      'Clouds wheel beneath the station. On the dark side of the terminator, cities trace the edges of the land.',
    focus: 0.75,
    image: '/media/earth-orbit.webp',
  },
  {
    id: 'moon',
    anchor: 4,
    meters: MOON_DISTANCE_KM * 1000,
    title: 'Earthrise',
    region: 'The Moon · Near the lunar limb',
    description:
      'A blue Earth hangs over the crater rim. Low sunlight picks out the peaks while the basin lies in shadow.',
    focus: 0.71,
    image: '/media/moonrise.webp',
  },
  {
    id: 'solar',
    anchor: 5,
    meters: 5.2 * AU_METERS,
    title: 'Giant worlds',
    region: 'Solar system · Jupiter encounter',
    description:
      'Io slips across the cloud belts of Jupiter. From this encounter, explore the Sun and each of its eight planets.',
    focus: 0.665,
    image: '/media/giant-worlds.webp',
  },
  {
    id: 'stellar',
    anchor: 6,
    meters: 7600 * LIGHT_YEAR_METERS,
    title: 'Between stars',
    region: 'Carina · NGC 3324',
    description:
      'Starlight carves a cavity in a cloud of dust and gas. Along its rim, new stars are taking shape.',
    focus: 0.61,
    image: '/media/stellar-cloud.webp',
  },
  {
    id: 'cosmos',
    anchor: 7,
    meters: 46e9 * LIGHT_YEAR_METERS,
    title: 'Cosmic frontier',
    region: 'Extragalactic sky · Cosmic web',
    description:
      'Galaxies gather along filaments, with vast voids between them. Each light reaching Earth carries a different moment of the past.',
    focus: 0.61,
    image: '/media/galaxy-field.webp',
  },
] as const
