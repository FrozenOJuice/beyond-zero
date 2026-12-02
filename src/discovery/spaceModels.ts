// Physical reference quantities are kept outside the renderer's local coordinate frames.
export const AU_KM = 149_597_870.7
const secondsPerJulianYear = 365.25 * 86_400
const lightSpeedKmS = 299_792.458
export const LY_KM = lightSpeedKmS * secondsPerJulianYear
export const EARTH_RADIUS_KM = 6371.0084
export const SUN_RADIUS_KM = 695_700
export const MOON_DISTANCE_KM = 384_400
export const SYNODIC_MONTH_DAYS = 29.53059

export const spaceSources = {
  aurora: {
    name: 'NASA · Auroras',
    url: 'https://science.nasa.gov/sun/auroras/',
  },
  orbit: {
    name: 'ESA · Types of orbit',
    url: 'https://www.esa.int/Enabling_Support/Space_Transportation/Types_of_orbits',
  },
  moon: {
    name: 'NASA · Moon phases',
    url: 'https://science.nasa.gov/moon/moon-phases/',
  },
  planets: {
    name: 'JPL · Planetary physical parameters',
    url: 'https://ssd.jpl.nasa.gov/planets/phys_par.html',
  },
  stars: {
    name: 'NASA · The lives, times and deaths of stars',
    url: 'https://science.nasa.gov/universe/stories/quick-reads/the-lives-times-and-deaths-of-stars/',
  },
  cosmos: {
    name: 'D. Hogg · Distance measures in cosmology',
    url: 'https://arxiv.org/abs/astro-ph/9905116',
  },
} as const

function bounded(value: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : min
}

export function sampleAurora(input: number) {
  const activity = bounded(input, 0, 1)
  return {
    activity,
    // Art-directed particle density relative to the strongest illustrated display.
    precipitation: 0.12 + 0.88 * activity,
    band:
      activity < 0.33
        ? 'Quiet oval'
        : activity < 0.7
          ? 'Brightening arcs'
          : 'Expanded oval',
    oxygenAltitudeKm: 140,
    nitrogenAltitudeKm: 95,
  }
}

export function sampleOrbit(input: number) {
  const altitudeKm = bounded(input, 160, 50_000)
  const radius = EARTH_RADIUS_KM + altitudeKm
  const speedKmS = Math.sqrt(398_600.435507 / radius)
  return {
    altitudeKm,
    speedKmS,
    periodMinutes: (2 * Math.PI * radius) / (speedKmS * 60),
  }
}

const phaseNames = [
  'New Moon',
  'Waxing crescent',
  'First quarter',
  'Waxing gibbous',
  'Full Moon',
  'Waning gibbous',
  'Last quarter',
  'Waning crescent',
] as const

export function sampleMoon(input: number) {
  const remainder = Number.isFinite(input) ? input % SYNODIC_MONTH_DAYS : 0
  const ageDays = remainder < 0 ? remainder + SYNODIC_MONTH_DAYS : remainder
  const fraction = ageDays / SYNODIC_MONTH_DAYS
  const angleRad = fraction * 2 * Math.PI
  // Allow a quarter-day around the four principal phases for an hourly/day slider.
  const nearestQuarter = Math.round(fraction * 4)
  const nearQuarter =
    (Math.abs(fraction * 4 - nearestQuarter) * SYNODIC_MONTH_DAYS) / 4 <= 0.25
  const index = nearQuarter
    ? (nearestQuarter * 2) % 8
    : Math.floor(fraction * 4) * 2 + 1
  return {
    ageDays,
    angleRad,
    illuminatedFraction: (1 - Math.cos(angleRad)) / 2,
    name: phaseNames[index]!,
  }
}

export interface Planet {
  name: string
  radiusKm: number
  orbitAu: number
  periodYears: number
  moons: readonly string[]
  phenomenon: string
  color: string
}

// Mean planetary radii, rounded J2000 semimajor axes, sidereal periods in Julian years.
export const PLANETS: readonly Planet[] = [
  {
    name: 'Mercury',
    radiusKm: 2439.4,
    orbitAu: 0.3871,
    periodYears: 0.2408467,
    moons: [],
    phenomenon:
      'Impact basins and long scarps mark a rocky world that contracted as its interior cooled.',
    color: '#b2a79c',
  },
  {
    name: 'Venus',
    radiusKm: 6051.8,
    orbitAu: 0.72334,
    periodYears: 0.61519726,
    moons: [],
    phenomenon:
      'Sulfuric-acid clouds hide a volcanic surface beneath a dense carbon dioxide atmosphere.',
    color: '#ddc595',
  },
  {
    name: 'Earth',
    radiusKm: EARTH_RADIUS_KM,
    orbitAu: 1,
    periodYears: 1.0000174,
    moons: ['Moon'],
    phenomenon:
      'Liquid oceans and a moving atmosphere carry heat between the equator and the poles.',
    color: '#89acc2',
  },
  {
    name: 'Mars',
    radiusKm: 3389.5,
    orbitAu: 1.52371,
    periodYears: 1.8808476,
    moons: ['Phobos', 'Deimos'],
    phenomenon:
      'Fine iron-rich dust colors the surface and sometimes rises into planet-wide storms.',
    color: '#cb8865',
  },
  {
    name: 'Jupiter',
    radiusKm: 69911,
    orbitAu: 5.20289,
    periodYears: 11.862615,
    moons: ['Io', 'Europa'],
    phenomenon:
      'Fast jets shear the cloud bands. Nearby Io flexes under tidal forces that power active volcanoes.',
    color: '#c7a282',
  },
  {
    name: 'Saturn',
    radiusKm: 58232,
    orbitAu: 9.53668,
    periodYears: 29.447498,
    moons: ['Titan', 'Enceladus'],
    phenomenon:
      'Countless icy particles trace broad rings. Enceladus vents water-rich plumes through fractures near its south pole.',
    color: '#dbc693',
  },
  {
    name: 'Uranus',
    radiusKm: 25362,
    orbitAu: 19.18916,
    periodYears: 84.016846,
    moons: ['Miranda', 'Titania'],
    phenomenon:
      'A spin axis tipped almost onto its side gives the poles decades of seasonal light and darkness.',
    color: '#a0c9ca',
  },
  {
    name: 'Neptune',
    radiusKm: 24622,
    orbitAu: 30.06992,
    periodYears: 164.79132,
    moons: ['Triton'],
    phenomenon:
      'Winds sweep clouds around the planet. Its large moon Triton circles in the opposite direction to Neptune’s rotation.',
    color: '#7c9cc4',
  },
]

export function sampleStar(input: number) {
  const massSolar = bounded(input, 0.1, 80)
  if (massSolar < 0.3) {
    return {
      massSolar,
      stages: [
        'Molecular cloud',
        'Red dwarf',
        'Slow exhaustion',
        'White dwarf',
      ],
      fate: 'White dwarf',
      note: 'Very low mass stars use their hydrogen so slowly that their predicted remnants have yet to form in the age of the universe.',
    }
  }
  if (massSolar < 8) {
    return {
      massSolar,
      stages: ['Molecular cloud', 'Main sequence', 'Red giant', 'White dwarf'],
      fate: 'White dwarf',
      note: 'In this single-star track the expanding giant sheds its envelope, leaving a compact core to cool.',
    }
  }
  if (massSolar < 25) {
    return {
      massSolar,
      stages: [
        'Molecular cloud',
        'Massive star',
        'Core collapse',
        'Neutron star',
      ],
      fate: 'Neutron star',
      note: 'This illustrative collapse leaves a dense remnant. The core structure and mass lost during the star’s life affect the outcome.',
    }
  }
  return {
    massSolar,
    stages: ['Molecular cloud', 'Massive star', 'Core collapse', 'Black hole'],
    fate: 'Black hole',
    note: 'This example retains enough core mass to form a black hole. Winds, composition and binary companions can change the outcome.',
  }
}

// Flat matter + cosmological constant, adequate to the displayed precision over 0 ≤ z ≤ 14.
const omegaMatter = 0.315
const hubbleKmSPerMpc = 67.4
const parsecKm = (648_000 / Math.PI) * AU_KM
const hubbleTimeGyr =
  (1e6 * parsecKm) / (hubbleKmSPerMpc * secondsPerJulianYear * 1e9)

export function sampleCosmos(input: number) {
  const redshift = bounded(input, 0, 14)
  // Simpson quadrature in log(1+z) samples the late and early expansion smoothly.
  const intervals = 64
  const step = Math.log1p(redshift) / intervals
  let timeIntegral = 0
  let distanceIntegral = 0
  for (let i = 0; i <= intervals; i++) {
    const onePlusZ = Math.exp(i * step)
    const expansion = Math.sqrt(omegaMatter * onePlusZ ** 3 + (1 - omegaMatter))
    const weight = i === 0 || i === intervals ? 1 : i % 2 === 0 ? 2 : 4
    timeIntegral += weight / expansion
    distanceIntegral += (weight * onePlusZ) / expansion
  }
  const factor = (hubbleTimeGyr * step) / 3
  return {
    redshift,
    lookbackGyr: timeIntegral * factor,
    comovingGly: distanceIntegral * factor,
    // Emitted wavelength divided by observed wavelength, equivalently a_emit / a_now.
    emittedFraction: 1 / (1 + redshift),
  }
}
