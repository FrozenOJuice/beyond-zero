import { CHALLENGER_DEPTH_METERS } from '../discovery/oceanModels'
import type { OceanStudyId } from '../discovery/studies'

export const lowestTravel = -92
const run = -lowestTravel - 10
const shelfHeight = (q: number) => 1.5 + 17 * Math.expm1(q / 5)
const drop = CHALLENGER_DEPTH_METERS + shelfHeight(lowestTravel)
export function heightAt(q: number) {
  if (q >= 0) return 1.5 + 7 * Math.expm1(q / 2)
  return shelfHeight(q) - drop * (Math.max(0, -q - 10) / run) ** 2
}
export function stationAtDepth(depth: number) {
  let a = 0,
    b = run
  for (let i = 0; i < 24; i++) {
    const mid = (a + b) / 2
    if (-heightAt(-10 - mid) < depth) a = mid
    else b = mid
  }
  return (a + b) / 2
}
export const ease = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return k * k * (3 - 2 * k)
}
export const laneX = (s: number) =>
  -0.98 + ease(0, 9, s) * (4.5 * Math.sin(s * 0.092) + 2.2 * Math.sin(s * 0.23))
export function laneY(s: number) {
  const slope = shelfHeight(-10 - s) - (6.9 * s * s) / (s + 16)
  const terrace = ease(43, 51, s) * (1 - ease(55.5, 65.5, s))
  return slope + (-281.9 - 0.21 * (s - 52) - slope) * terrace
}
export const laneZ = (s: number) =>
  0.49 * shelfHeight(-10 - s) - (6 * s * s) / (s + 0.85)

// Depth, optical lane offsets (x, y, z), and model scale.
export const anglerPass = [1300, 2.3, 0.3, -6, 0.79] as const

export function depthBand(d: number): {
  place: string
  plate: string
  study?: OceanStudyId
} {
  if (d >= CHALLENGER_DEPTH_METERS - 0.01)
    return {
      place: 'Challenger Deep',
      plate: 'hadal',
      study: 'trench-pressure',
    }
  if (d >= 6000)
    return { place: 'Hadal trench', plate: 'hadal', study: 'trench-pressure' }
  if (d >= 4000)
    return { place: 'Abyssal plain', plate: 'abyss', study: 'whale-fall' }
  if (d >= 1000)
    return { place: 'Midnight zone', plate: 'midnight', study: 'living-light' }
  if (d >= 200)
    return {
      place: 'Twilight zone',
      plate: 'twilight',
      study: 'night-migration',
    }
  if (d >= 45) return { place: 'Shelf break', plate: 'reef' }
  if (d > 0.3) return { place: 'Sunlit reef', plate: 'reef' }
  if (d < -55) return { place: 'Lower atmosphere', plate: 'atmosphere' }
  return { place: 'Open water', plate: 'surface' }
}
