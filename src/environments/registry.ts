import { spaceEnvironments } from './space'

// Physical values are interpreted in their local observational reference frame.
export interface Environment {
  id: string
  anchor: number
  meters: number
  title: string
  region: string
  description: string
  focus?: number
  image: string
}

export const environments: readonly Environment[] = [
  {
    id: 'hadal',
    anchor: -5,
    meters: -10935,
    title: 'Challenger Deep',
    region: 'Hadal zone · Mariana Trench',
    description:
      'The trench walls open onto soft sediment. Here, nearly eleven kilometers beneath the surface, the descent comes to rest.',
    focus: 0.64,
    image: '/media/hadal.webp',
  },
  {
    id: 'abyss',
    anchor: -4,
    meters: -4500,
    title: 'The abyss',
    region: 'Abyssal seafloor · 4,000–6,000 m',
    description:
      'A whale skeleton lies across the plain. In this food-poor world, even the oil held inside its bones can sustain a community.',
    focus: 0.58,
    image: '/media/abyss.webp',
  },
  {
    id: 'midnight',
    anchor: -3,
    meters: -2200,
    title: 'Midnight zone',
    region: 'Bathypelagic · 1,000–4,000 m',
    description:
      'Sunlight has ended. In the still water a pinprick of living light hangs just ahead of an anglerfish’s jaws.',
    focus: 0.53,
    image: '/media/midnight.webp',
  },
  {
    id: 'twilight',
    anchor: -2,
    meters: -600,
    title: 'Twilight zone',
    region: 'Mesopelagic · 200–1,000 m',
    description:
      'The last blue daylight filters through a drifting jelly. Lanternfish wait in the dim water for the cover of night.',
    focus: 0.82,
    image: '/media/twilight.webp',
  },
  {
    id: 'reef',
    anchor: -1,
    meters: -12,
    title: 'Sunlit reef',
    region: 'Sunlight zone',
    description:
      'Refracted sunlight moves across the coral as a school of chromis turns in the current.',
    image: '/media/reef.webp',
  },
  {
    id: 'surface',
    anchor: 0,
    meters: 0,
    title: 'Sea level',
    region: 'Ocean surface',
    description:
      'First light breaks across the swell. From this horizon, travel up through the clouds or down into the reef.',
    image: '/media/surface.webp',
  },
  {
    id: 'air',
    anchor: 1,
    meters: 3000,
    title: 'Cloud sea',
    region: 'Lower atmosphere',
    description:
      'Above the marine cloud deck, warm light catches the cloud tops while their valleys linger in shadow.',
    image: '/media/atmosphere.webp',
  },
  ...spaceEnvironments,
]
