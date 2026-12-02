// All depths in this module are positive meters below mean sea level.
export const CHALLENGER_DEPTH_METERS = 10_935
export const EVEREST_HEIGHT_METERS = 8_848.86

export const oceanSources = {
  migration: {
    name: 'MBARI · Vertical migration studies',
    url: 'https://www.mbari.org/project/vertical-migration-studies/',
  },
  bioluminescence: {
    name: 'MBARI · Living light in the midnight zone',
    url: 'https://annualreport.mbari.org/2020/story/finding-resilience-and-relaxation-in-the-midnight-zone',
  },
  whaleFall: {
    name: 'Sumida and colleagues · An abyssal whale fall',
    url: 'https://doi.org/10.1038/srep22139',
  },
  challenger: {
    name: 'NOAA · Measuring Challenger Deep',
    url: 'https://repository.library.noaa.gov/view/noaa/33477',
  },
} as const

function boundedDepth(value: number) {
  return Number.isFinite(value)
    ? Math.max(0, Math.min(CHALLENGER_DEPTH_METERS, value))
    : 0
}

// An illustrative western Pacific temperature profile in °C.
// The slight hadal rise represents in-situ temperature, including compression.
const thermalProfile = [
  [0, 28],
  [100, 24],
  [200, 15],
  [600, 7],
  [1000, 4],
  [2200, 2.3],
  [4500, 1.5],
  [6000, 1.6],
  [CHALLENGER_DEPTH_METERS, 2.45],
] as const

function temperatureAt(depth: number) {
  for (let i = 1; i < thermalProfile.length; i++) {
    const previous = thermalProfile[i - 1]!
    const current = thermalProfile[i]!
    if (depth <= current[0]) {
      const t = (depth - previous[0]) / (current[0] - previous[0])
      return previous[1] + t * (current[1] - previous[1])
    }
  }
  return thermalProfile[thermalProfile.length - 1]![1]
}

// Saunders (1981), standard seawater at the latitude of Challenger Deep.
// Invert z = b*p - c*p² using a rationalized root for precision near zero.
const latitudeRad = (11.37 * Math.PI) / 180
const b = 1 - 0.001 * (5.92 + 5.25 * Math.sin(latitudeRad) ** 2)
const c = 2.21e-6
const atmosphericMPa = 0.101325

export function relativeDaylight(depthMeters: number) {
  return depthMeters >= 1000 ? 0 : 0.01 ** (Math.max(0, depthMeters) / 200)
}

export function sampleOcean(input: number) {
  const depthMeters = boundedDepth(input)
  const gaugeDbar =
    (2 * depthMeters) / (b + Math.sqrt(b * b - 4 * c * depthMeters))
  const absolutePressureMPa = atmosphericMPa + gaugeDbar * 0.01
  // Example clear-water irradiance, normalized to daylight at the surface.
  const sunlightFraction = relativeDaylight(depthMeters)
  return {
    depthMeters,
    temperatureC: temperatureAt(depthMeters),
    absolutePressureMPa,
    absolutePressureAtm: absolutePressureMPa / atmosphericMPa,
    sunlightFraction,
    lightLabel:
      depthMeters >= 1000
        ? 'No sunlight'
        : depthMeters >= 200
          ? 'Faint blue daylight'
          : 'Sunlit water',
  }
}

export function compareEverest(input: number) {
  const depth = boundedDepth(input)
  return {
    summitClearanceMeters: depth - EVEREST_HEIGHT_METERS,
    everestFraction: depth / EVEREST_HEIGHT_METERS,
  }
}

export function sampleMigration(input: number) {
  const hour = Number.isFinite(input) ? ((input % 24) + 24) % 24 : 12
  // Two-hour dawn and dusk windows, using local solar time for the experiment.
  const rise = (start: number) => {
    const t = Math.max(0, Math.min(1, (hour - start) / 2))
    return t * t * (3 - 2 * t)
  }
  const dayFraction = rise(5) - rise(17)
  const phase =
    hour >= 5 && hour < 7
      ? 'Descending at dawn'
      : hour >= 7 && hour < 17
        ? 'Daytime refuge'
        : hour >= 17 && hour < 19
          ? 'Ascending at dusk'
          : 'Night feeding'
  return { hour, dayFraction, depthMeters: 80 + dayFraction * 520, phase }
}

// These case studies compare organisms from different parts of the water column.
export const bioluminescenceModes = [
  {
    label: 'Hunting',
    organism: 'Black seadevil',
    action: 'Light the lure',
    description:
      'A female anglerfish holds a luminous lure just ahead of her jaws. A curious animal that follows it swims within reach.',
  },
  {
    label: 'Communication',
    organism: 'Midwater octopus',
    action: 'Reveal the signal',
    description:
      'In the upper midnight zone, a mature female Japetella can illuminate a yellow ring around her mouth. Researchers think this helps a mate find her.',
  },
  {
    label: 'Defence',
    organism: 'Bomber worm',
    action: 'Release a decoy',
    description:
      'A disturbed Swima releases a small sac that glows green. The decoy stays behind as the worm paddles away.',
  },
] as const

export const whaleFallStages = [
  {
    label: 'Scavengers',
    time: 'First months',
    resource: 'Soft tissue',
    description:
      'Mobile scavengers gather at the carcass. Amphipods tear at the soft tissue, and scraps enrich the mud around it.',
  },
  {
    label: 'Enrichment',
    time: 'Months to years',
    resource: 'Enriched sediment',
    description:
      'Organic matter settles around the bones. Dense patches of small worms and crustaceans feed in this newly enriched sediment.',
  },
  {
    label: 'Sulfide community',
    time: 'Years to decades',
    resource: 'Bone lipids',
    description:
      'Microbes break down fats retained in the bones. Sulfide released during decay fuels sulfur-oxidizing bacteria at the bone surface.',
  },
] as const
