import { skyReading, summit } from '../sky/route'
import { depthBand, heightAt, lowestTravel, stationAtDepth } from './transect'
import type { StudyId } from '../discovery/studies'

const shallowStudies: Partial<Record<string, StudyId>> = {
  'Open water': 'wind-and-swell',
  'Lower atmosphere': 'weather-layer',
  'Sunlit reef': 'fading-light',
}

export function readPassage(q: number) {
  const height = heightAt(Math.min(12.12, q))
  if (q > 12.12) {
    const { reading, ...area } = skyReading(q)
    return {
      ...area,
      study: shallowStudies[area.place] ?? area.study,
      plate: area.place === 'Lower atmosphere' ? 'atmosphere' : area.plate,
      height,
      aboveClouds: true,
      distance: reading.value + ' ' + reading.unit,
      reference: reading.reference,
    }
  }
  const area = depthBand(-height)
  return {
    ...area,
    study: shallowStudies[area.place] ?? area.study,
    height,
    aboveClouds: false,
    distance:
      (height >= 0 ? '+' : '−') +
      Math.abs(height).toFixed(Math.abs(height) < 10 ? 1 : 0) +
      ' m',
    reference: 'Mean sea level',
  }
}

// These are camera stops on the compressed route. The readout supplies the
// physical measurement and its reference at each stop.
const positions = [
  lowestTravel,
  ...[8200, 4500, 2200, 600, 120].map((depth) => -10 - stationAtDepth(depth)),
  -7.9,
  0,
  12.12,
  22,
  28,
  32,
  46,
  66,
  84,
  88,
  94,
  97,
  summit,
]

export const passageStops = positions
  .map((q) => {
    const { place, distance, reference } = readPassage(q)
    return { q, place, distance, reference }
  })
  .reverse()

export type PassageStop = (typeof passageStops)[number]

const studyStops: Record<StudyId, string> = {
  'wind-and-swell': 'Open water',
  'fading-light': 'Sunlit reef',
  'weather-layer': 'Lower atmosphere',
  'night-migration': 'Twilight zone',
  'living-light': 'Midnight zone',
  'whale-fall': 'Abyssal plain',
  'trench-pressure': 'Challenger Deep',
  'polar-light': 'Upper atmosphere',
  'orbital-motion': 'International Space Station',
  'lunar-phases': 'Lunar passage',
  'planet-atlas': 'Solar system',
  'stellar-lives': 'Between stars',
  'ancient-light': 'Cosmic frontier',
}

export function stopForStudy(id: StudyId) {
  return passageStops.find((stop) => stop.place === studyStops[id])!
}
