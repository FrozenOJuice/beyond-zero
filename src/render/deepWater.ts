import { environments } from '../environments/registry'
import { sampleJourney } from '../journey/model'
import { smoothRange } from './optics'

export const oceanStops = environments.filter((e) => e.anchor <= -2).reverse()
export function stationVisibility(position: number, anchor: number) {
  // The approaching escarpment crosses the frame in the plate shader.
  if (anchor === -4 && position < -4)
    return 1 - smoothRange(0.24, 0.94, -position - 4)
  if (anchor === -5) return smoothRange(0.04, 0.45, -position - 4)
  const weight = 1 - smoothRange(0.05, 0.93, Math.abs(position - anchor))
  if (!weight) return 0
  const depth = -sampleJourney(position).elevationMeters
  if (anchor === -2) return weight * (1 - smoothRange(690, 1000, depth))
  if (anchor === -4) return weight * smoothRange(3150, 4060, depth)
  return weight
}
export function reefDeparture(position: number) {
  return smoothRange(1, 1.88, -position)
}
