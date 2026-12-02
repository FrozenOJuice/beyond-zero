// Visual anchors are dimensionless. Meters are measured from mean sea level.
export interface Environment {
  id: string
  number: string
  anchor: number
  meters: number
  title: string
  region: string
  description: string
  image: string
}

export const environments: readonly Environment[] = [
  {
    id: 'reef',
    number: '03',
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
    number: '01',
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
    number: '02',
    anchor: 1,
    meters: 3000,
    title: 'Cloud sea',
    region: 'Lower atmosphere',
    description:
      'Above the marine cloud deck, warm light catches the cloud tops while their valleys linger in shadow.',
    image: '/media/atmosphere.webp',
  },
]
