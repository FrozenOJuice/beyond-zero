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
export function narrationAt(position: number) {
  if (position > 0.015 && position < 0.55) return marineAir
  if (position < -0.04 && position >= -0.5) return waterline
  return sampleJourney(position).active
}
