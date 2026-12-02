import { PLANETS } from '../discovery/spaceModels'
import { smoothRange } from './optics'
export type Sightline = 'Nebula' | 'Proxima b' | 'TRAPPIST-1 e'
export type WorldFrame = {
  index: number
  weight: number
  radius: number
  x: number
  y: number
  transfer?: number
  atlas: boolean
}
export const worldNames = ['Sun', ...PLANETS.map((p) => p.name)]
export const worldMap = (index: number) =>
  '/media/worlds/' + (worldNames[index] ?? 'Mars').toLowerCase() + '.webp'
export const ringMap = '/media/worlds/saturn-ring.webp'
export function worldFrame(
  p: number,
  selected: number | null,
  sight: Sightline,
): WorldFrame | null {
  if (selected !== null && Math.abs(p - 5) < 0.06)
    return {
      index: selected,
      weight: 1,
      radius: selected === 6 ? 0.22 : 0.31,
      x: 0.68,
      y: 0.54,
      atlas: true,
    }
  if (Math.abs(p - 6) < 0.01 && sight !== 'Nebula')
    return {
      index: sight === 'Proxima b' ? 9 : 10,
      weight: 1,
      radius: 0.32,
      x: 0.65,
      y: 0.49,
      atlas: false,
    }
  if (p > 3.08 && p < 3.9) {
    const t = (p - 3.08) / 0.82
    const radius = 0.024 + 2.35 * Math.exp(-6 * t)
    return {
      index: 3,
      weight: smoothRange(0, 0.046, t) * (1 - smoothRange(0.78, 1, t)),
      transfer: t,
      radius,
      x: 0.67 - 0.015 * t,
      y: 0.85 - radius - 0.13 * t,
      atlas: false,
    }
  }
  if (p > 5.084 && p < 5.29) {
    const t = (p - 5.084) / 0.206
    const encounter = Math.sin(t * Math.PI)
    return {
      index: 6,
      weight: smoothRange(0, 0.11, t) * (1 - smoothRange(0.86, 1, t)),
      radius: 0.04 + 0.21 * encounter ** 1.45,
      x: 0.74 - 0.29 * t,
      y: 0.55,
      atlas: false,
    }
  }
  if (p > 5.56 && p < 5.83) {
    const t = (p - 5.56) / 0.27
    return {
      index: t < 0.52 ? 9 : 10,
      weight: Math.sin((t < 0.52 ? t / 0.52 : (t - 0.52) / 0.48) * Math.PI),
      radius:
        0.075 +
        0.18 * Math.sin((t < 0.52 ? t / 0.52 : (t - 0.52) / 0.48) * Math.PI),
      x: 0.72 - 0.19 * t,
      y: 0.54,
      atlas: false,
    }
  }
  return null
}
