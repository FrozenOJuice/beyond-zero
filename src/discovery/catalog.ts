import { skyStudiesByEnvironment } from './spaceStudies'
import { studies, type StudyId } from './studies'
export interface Discovery {
  id: string
  environment: string
  title: string
  body: string
  source: { name: string; url: string }
  references?: readonly { name: string; url: string }[]
}
const supportingSources: Partial<Record<StudyId, Discovery['references']>> = {
  'living-light': [
    {
      name: 'MBARI · Bomber worm',
      url: 'https://www.mbari.org/animal/bomber-worm/',
    },
  ],
  'whale-fall': [
    {
      name: 'Smith and Baco · Whale-fall succession',
      url: 'https://www.soest.hawaii.edu/oceanography/faculty/csmith/Files/Smith%20and%20Baco%202003.pdf',
    },
  ],
  'planet-atlas': [
    {
      name: 'JPL · Planetary orbital elements',
      url: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html',
    },
  ],
  'ancient-light': [
    {
      name: 'Planck Collaboration · Expansion parameters',
      url: 'https://arxiv.org/abs/1807.06209',
    },
  ],
}
export const discoveries: readonly Discovery[] = [
  {
    id: 'outer-sun',
    environment: 'stellar',
    title: 'Beyond the heliopause',
    body: 'Voyager 1 sampled interstellar plasma at about 122 AU. Farther from the Sun, its gravity can still bind icy comets in the inferred Oort cloud. Proxima b and TRAPPIST-1 e are examples of nearby exoplanets. The red dwarf and its rocky companion in the passage are illustrative.',
    source: {
      name: 'NASA · The Oort cloud',
      url: 'https://science.nasa.gov/solar-system/oort-cloud/facts/',
    },
    references: [
      {
        name: 'NASA · Proxima Centauri b',
        url: 'https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/',
      },
      {
        name: 'NASA · TRAPPIST-1 e',
        url: 'https://science.nasa.gov/exoplanet-catalog/trappist-1-e/',
      },
    ],
  },
  {
    id: 'observable-horizon',
    environment: 'cosmos',
    title: 'An observer’s horizon',
    body: 'The final scale is the approximate present radius of our observable universe. It describes how far signals could have reached us during cosmic history. Another observer has a different horizon. The live survey illustrates a web of galaxies. The Webb image in this journal shows a much nearer field.',
    source: {
      name: 'Davis and Lineweaver · Cosmological horizons',
      url: 'https://arxiv.org/abs/astro-ph/0310808',
    },
    references: [
      {
        name: 'ESA/Webb · Stephan’s Quintet',
        url: 'https://esawebb.org/images/weic2208a/',
      },
    ],
  },
  ...Object.entries(skyStudiesByEnvironment).map(([environment, id]) => ({
    environment,
    id,
    title: studies[id].title,
    body: studies[id].body,
    source: studies[id].source,
    references: supportingSources[id] ?? [],
  })),
  ...(
    [
      ['night-migration', 'twilight'],
      ['living-light', 'midnight'],
      ['whale-fall', 'abyss'],
      ['trench-pressure', 'hadal'],
    ] as const
  ).map(([id, environment]) => ({
    id,
    environment,
    title: studies[id].title,
    body: studies[id].body,
    source: studies[id].source,
    references: supportingSources[id] ?? [],
  })),
  {
    id: 'hadal-amphipods',
    environment: 'hadal',
    title: 'Life below the fish record',
    body: 'Hirondellea gigas amphipods have been collected at 10,929 m in the Mariana Trench. The deepest filmed fish was a snailfish at 8,336 m in a different trench. The Challenger Deep scene depicts invertebrate habitat.',
    source: {
      name: 'Lan and colleagues · Challenger Deep amphipods',
      url: 'https://pubmed.ncbi.nlm.nih.gov/28429829/',
    },
    references: [
      {
        name: 'NOAA · Deepest observed fish',
        url: 'https://oceanexplorer.noaa.gov/ocean-fact/what-is-the-deepest-living-fish/',
      },
    ],
  },
  {
    id: 'wind-and-swell',
    environment: 'surface',
    title: studies['wind-and-swell'].title,
    body: studies['wind-and-swell'].body,
    source: studies['wind-and-swell'].source,
  },
  {
    id: 'surface-light',
    environment: 'surface',
    title: 'The sunlit layer',
    body: 'Just below this horizon lies the sunlit zone. In clear ocean water, its lower boundary is often placed around 200 meters. Water clarity and the angle of the sun change how much light makes the journey.',
    source: {
      name: 'NOAA · National Ocean Service',
      url: 'https://oceanservice.noaa.gov/facts/light_travel.html',
    },
  },
  {
    id: 'fading-light',
    environment: 'reef',
    title: 'Light beneath the surface',
    body: 'Red light is absorbed more strongly than blue as sunlight travels through clear seawater. Warm colors fade with distance, even here in the sunlit layer.',
    source: {
      name: 'NOAA · National Ocean Service',
      url: 'https://oceanservice.noaa.gov/facts/oceanblue.html',
    },
  },
  {
    id: 'reef-partners',
    environment: 'reef',
    title: 'A reef built on sunlight',
    body: 'Most tropical reef-building corals house microscopic algae in their tissues. In clear, shallow water these algae use sunlight to make sugars that help feed their hosts.',
    source: {
      name: 'NOAA · National Ocean Service',
      url: 'https://oceanservice.noaa.gov/facts/coralwaters.html',
    },
  },
  {
    id: 'weather-layer',
    environment: 'air',
    title: 'A sky in motion',
    body: 'The troposphere starts at Earth’s surface. It holds most of the atmosphere’s water vapor, and nearly all the weather we experience unfolds within it.',
    source: {
      name: 'NASA · Earth Science',
      url: 'https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/',
    },
  },
]
