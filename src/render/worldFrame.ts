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
  if (p > 5.04 && p < 5.26) {
    const t = (p - 5.04) / 0.22
    return {
      index: 6,
      weight: smoothRange(0, 0.34, t) * (1 - smoothRange(0.68, 1, t)),
      radius: 0.2 + 0.16 * (1 - t),
      x: 0.59 + 0.12 * t,
      y: 0.55,
      atlas: false,
    }
  }
  if (p > 5.56 && p < 5.83) {
    const t = (p - 5.56) / 0.27
    return {
      index: t < 0.52 ? 9 : 10,
      weight: Math.sin((t < 0.52 ? t / 0.52 : (t - 0.52) / 0.48) * Math.PI),
      radius: 0.26 + 0.05 * t,
      x: 0.67 - 0.15 * t,
      y: 0.54,
      atlas: false,
    }
  }
  return null
}
