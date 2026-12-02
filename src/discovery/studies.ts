import { spaceStudies, skyStudiesByEnvironment } from './spaceStudies'
import { oceanSources } from './oceanModels'
import type { Discovery } from './catalog'

export const studies = {
  ...spaceStudies,
  'night-migration': {
    title: 'The daily ascent',
    label: 'Local solar time',
    unit: 'h',
    min: 0,
    max: 24,
    step: 0.5,
    initial: 12,
    body: 'Many lanternfish spend daylight hours at depth, then rise to feed after dusk. Follow one illustrative migrating cohort through a day. Individuals and species take different routes.',
    source: oceanSources.migration,
  },
  'living-light': {
    title: 'Signals in the dark',
    label: 'Light behavior',
    unit: '',
    min: 0,
    max: 2,
    step: 1,
    initial: 0,
    body: 'Compare three uses of biological light across deep pelagic habitats. These field sketches bring together organisms observed at different depths and locations.',
    source: oceanSources.bioluminescence,
  },
  'whale-fall': {
    title: 'After the fall',
    label: 'Community stage',
    unit: '',
    min: 0,
    max: 2,
    step: 1,
    initial: 2,
    body: 'Follow the transfer of energy from whale tissue to enriched sediment and oil-rich bones. The pictured fall at 4,500 m is a reconstruction. Stages can overlap and their duration varies.',
    source: oceanSources.whaleFall,
  },
  'trench-pressure': {
    title: 'The weight of water',
    label: 'Probe depth',
    unit: 'm',
    min: 0,
    max: 10935,
    step: 1,
    initial: 10935,
    body: 'Set a pressure probe anywhere in the water column. Compare the water column with Everest’s summit elevation above sea level.',
    source: oceanSources.challenger,
  },
  'wind-and-swell': {
    title: 'Wind and swell',
    label: 'Local wind',
    unit: 'm/s',
    min: 0,
    max: 12,
    step: 1,
    initial: 4,
    body: 'Raise the local wind to roughen the surface. The long swell keeps its ten-second rhythm as it carries energy from a distant wind field.',
    source: {
      name: 'NOAA · National Data Buoy Center',
      url: 'https://www.ndbc.noaa.gov/waveobs.shtml',
    },
  },
  'weather-layer': {
    title: 'Atmospheric sounding',
    label: 'Probe altitude',
    unit: 'm',
    min: 0,
    max: 3000,
    step: 50,
    initial: 900,
    body: 'Lift the probe through an example marine cloud deck. The temperature and pressure readouts follow the U.S. Standard Atmosphere.',
    source: {
      name: 'NOAA / NASA · U.S. Standard Atmosphere',
      url: 'https://ntrs.nasa.gov/citations/19770009539',
    },
  },
  'fading-light': {
    title: 'Underwater spectrum',
    label: 'Probe depth',
    unit: 'm',
    min: 0,
    max: 12,
    step: 1,
    initial: 6,
    body: 'Lower three equal beams through an idealized column of pure water. The fraction that survives absorption depends on wavelength and the distance traveled.',
    source: {
      name: 'NASA · Ocean Optics Protocols, corrected Table 1.1',
      url: 'https://oceandata.sci.gsfc.nasa.gov/files/resources/docs/technical/volivch1err1.pdf#page=3',
    },
  },
} as const satisfies Record<
  string,
  Pick<Discovery, 'title' | 'body' | 'source'> & {
    label: string
    unit: string
    min: number
    max: number
    step: number
    initial: number
  }
>

export type StudyId = keyof typeof studies
export const studyByEnvironment: Readonly<Partial<Record<string, StudyId>>> = {
  ...skyStudiesByEnvironment,
  twilight: 'night-migration',
  midnight: 'living-light',
  abyss: 'whale-fall',
  hadal: 'trench-pressure',
  surface: 'wind-and-swell',
  air: 'weather-layer',
  reef: 'fading-light',
}

function probeValue(id: StudyId, input: number) {
  const { min, max, initial } = studies[id]
  return Number.isFinite(input) ? Math.max(min, Math.min(max, input)) : initial
}

export function sampleWind(input: number) {
  const windMps = probeValue('wind-and-swell', input)
  return {
    windMps,
    // A visual mixing control. Wave height also depends on duration and fetch.
    chopStrength: windMps / studies['wind-and-swell'].max,
    swellPeriodSeconds: 10,
  }
}

export const cloudDeck = { baseMeters: 600, topMeters: 1200 } as const

export function sampleAir(input: number) {
  const altitudeMeters = probeValue('weather-layer', input)
  const geopotentialMeters =
    (6356766 * altitudeMeters) / (6356766 + altitudeMeters)
  const temperatureK = 288.15 - 0.0065 * geopotentialMeters
  const pressureHpa = 1013.25 * (temperatureK / 288.15) ** 5.25588
  const layer =
    altitudeMeters < cloudDeck.baseMeters
      ? 'Below cloud base'
      : altitudeMeters <= cloudDeck.topMeters
        ? 'Inside cloud deck'
        : 'Above cloud top'
  return {
    altitudeMeters,
    temperatureC: temperatureK - 273.15,
    pressureHpa,
    densityKgM3: (100 * pressureHpa) / (287.05 * temperatureK),
    layer,
  }
}

const spectralBands = [
  { name: 'Red', wavelengthNm: 650, absorptionPerMeter: 0.34 },
  { name: 'Green', wavelengthNm: 550, absorptionPerMeter: 0.0565 },
  { name: 'Blue', wavelengthNm: 450, absorptionPerMeter: 0.00922 },
] as const

export function sampleLight(input: number) {
  const depthMeters = probeValue('fading-light', input)
  return {
    depthMeters,
    bands: spectralBands.map(({ name, wavelengthNm, absorptionPerMeter }) => ({
      name,
      wavelengthNm,
      transmission: Math.exp(-absorptionPerMeter * depthMeters),
    })),
  }
}

export type OceanStudyId =
  'night-migration' | 'living-light' | 'whale-fall' | 'trench-pressure'
export const isOceanStudy = (id: string): id is OceanStudyId =>
  ['night-migration', 'living-light', 'whale-fall', 'trench-pressure'].includes(
    id,
  )
