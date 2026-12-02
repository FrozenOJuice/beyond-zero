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
  cameraY: number
  light: readonly [number, number, number]
}

export const environments: readonly Environment[] = [
  {
    id: 'deep',
    number: '03',
    anchor: -1,
    meters: -1000,
    title: 'Twilight zone',
    region: 'Open ocean',
    description: 'Follow the last traces of sunlight into the ocean interior.',
    image: '/media/deep.webp',
    cameraY: -1.5,
    light: [0.3, 0.72, 0.89],
  },
  {
    id: 'surface',
    number: '01',
    anchor: 0,
    meters: 0,
    title: 'Sea level',
    region: 'Ocean surface',
    description:
      'Between ocean and atmosphere, a thin horizon marks the beginning of our journey.',
    image: '/media/surface.webp',
    cameraY: 0,
    light: [0.79, 0.89, 0.9],
  },
  {
    id: 'air',
    number: '02',
    anchor: 1,
    meters: 3000,
    title: 'Troposphere',
    region: 'Lower atmosphere',
    description:
      'Rise into the moving air where clouds gather and weather takes shape.',
    image: '/media/atmosphere.webp',
    cameraY: 1.8,
    light: [1, 0.86, 0.72],
  },
]
