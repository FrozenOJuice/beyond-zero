import { spaceScale } from './spaceScale'
import { environments, type Environment } from '../environments/registry'

export const lowerBound = environments[0]!.anchor
export const upperBound = environments[environments.length - 1]!.anchor
export const clampTravel = (value: number) =>
  Math.min(upperBound, Math.max(lowerBound, value))

export function sampleJourney(
  value: number,
  stops: readonly Environment[] = environments,
) {
  const right = stops.findIndex((stop) => stop.anchor >= value)
  const upper = stops[right < 0 ? stops.length - 1 : right]!
  const lower =
    value === upper.anchor
      ? upper
      : stops[Math.max(0, (right < 0 ? stops.length : right) - 1)]!
  const span = upper.anchor - lower.anchor
  const t =
    span === 0 ? 0 : Math.max(0, Math.min(1, (value - lower.anchor) / span))
  const blend = t * t * (3 - 2 * t)
  // In each segment, compress distance increasingly far from the surface.
  const curve = (v: number) => Math.expm1(v * 3) / Math.expm1(3)
  const fraction =
    Math.abs(lower.meters) > Math.abs(upper.meters)
      ? 1 - curve(1 - t)
      : curve(t)
  const elevationMeters =
    value > 1 && stops === environments
      ? spaceScale(value).meters
      : lower.meters + (upper.meters - lower.meters) * fraction
  const meters = Math.round(elevationMeters) || 0
  return {
    lower,
    upper,
    blend,
    elevationMeters,
    meters,
    active: t < 0.5 ? lower : upper,
  }
}

export function nextAnchor(value: number, direction: 1 | -1) {
  return direction === 1
    ? (environments.find((stop) => stop.anchor > value + 0.00001)?.anchor ??
        upperBound)
    : ([...environments].reverse().find((stop) => stop.anchor < value - 0.00001)
        ?.anchor ?? lowerBound)
}
