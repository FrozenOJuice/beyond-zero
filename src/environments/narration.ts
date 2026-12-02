import { spacePassage } from './spacePassages'
import { environments } from './registry'
import { sampleJourney } from '../journey/model'

// Transitional text belongs to the adjoining chapter and shares its field notes.
const marineAir = {
  ...environments.find((e) => e.id === 'air')!,
  title: 'Marine air',
  description:
    'The water falls away. Low cloud gathers along the morning horizon.',
}
const waterline = {
  ...environments.find((e) => e.id === 'reef')!,
  title: 'The waterline',
  description:
    'A swell passes overhead. Sunlight breaks into moving bands beneath the surface.',
}
const zone = (id: string) => environments.find((e) => e.id === id)!
const blueWater = {
  ...zone('reef'),
  title: 'Open water',
  region: 'Leaving the reef',
  description:
    'The coral slope falls away. Suspended flecks drift past as the warm colors drain from view.',
}
const approach = {
  ...zone('midnight'),
  title: 'Toward the plain',
  region: 'Lower midnight zone',
  description:
    'The survey beam catches a rain of particles. Farther down, the first contours of the sediment plain come into view.',
}
const plain = {
  ...zone('abyss'),
  title: 'Across the plain',
  region: 'Abyssal seafloor',
  description:
    'The bones recede. Fine sediment gathers in shallow folds that lead toward the edge of the trench.',
}
const trench = {
  ...zone('hadal'),
  title: 'Into the trench',
  region: 'Hadal zone · Below 6,000 m',
  description:
    'Sediment lifts from a descending flank. Its folds lead toward an isolated channel in the floor of the Mariana Trench.',
}
export function narrationAt(position: number) {
  if (position > 0.015 && position < 0.55) return marineAir
  if (position < -0.04 && position >= -0.5) return waterline
  const sample = sampleJourney(position)
  if (position < -1.09) {
    const depth = -sample.elevationMeters
    if (depth < 200) return blueWater
    if (depth < 1000) return zone('twilight')
    if (depth < 3200) return zone('midnight')
    if (depth < 4000) return approach
    if (depth < 4820) return zone('abyss')
    if (depth < 6000) return plain
    return position <= -4.997 ? zone('hadal') : trench
  }
  if (position > 1) return spacePassage(position) ?? sample.active
  return sample.active
}
