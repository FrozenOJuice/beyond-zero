export interface Discovery {
  id: string
  environment: string
  title: string
  body: string
  source: { name: string; url: string }
}
export const discoveries: readonly Discovery[] = [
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
    environment: 'deep',
    title: 'The edge of daylight',
    body: 'Between roughly 200 and 1,000 meters, sunlight fades through the ocean’s twilight zone. Light may still be detectable here, but there is too little for photosynthesis.',
    source: {
      name: 'NOAA · National Ocean Service',
      url: 'https://oceanservice.noaa.gov/facts/light_travel.html',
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
