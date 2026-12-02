import { studies } from './studies'
export interface Discovery {
  id: string
  environment: string
  title: string
  body: string
  source: { name: string; url: string }
}
export const discoveries: readonly Discovery[] = [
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
