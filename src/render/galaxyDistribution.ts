import { smoothRange } from './optics'

export type Structure = 'disk' | 'cluster' | 'web'
export const structures: readonly Structure[] = ['disk', 'cluster', 'web']
export function structureWeight(kind: Structure, p: number, hold: boolean) {
  if (kind === 'disk')
    return smoothRange(6.02, 6.18, p) * (1 - smoothRange(6.39, 6.57, p))
  if (kind === 'cluster')
    return smoothRange(6.4, 6.58, p) * (1 - smoothRange(6.71, 6.86, p))
  return (
    smoothRange(6.72, 6.87, p) * (hold ? 1 : 1 - smoothRange(6.9, 6.998, p))
  )
}
// The lunar landscape leaves the lens before the Jovian disk enters it.
export function surfaceVisibility(station: number, p: number) {
  if (station === 4 && p > 4) return 1 - smoothRange(4.07, 4.42, p)
  if (station === 5)
    return smoothRange(4.48, 4.89, p) * (1 - smoothRange(5, 5.082, p))
  if (station === 6 && p < 6) return smoothRange(5.82, 5.98, p)
  return 1
}
export function skyDarkness(p: number, hold: boolean) {
  const deepSpace =
    smoothRange(5.002, 5.084, p) * (1 - smoothRange(5.78, 5.97, p))
  const outside =
    smoothRange(6.015, 6.18, p) * (hold ? 1 : 1 - smoothRange(6.89, 6.999, p))
  const innerSolar =
    smoothRange(4.1, 4.42, p) * (1 - smoothRange(4.49, 4.89, p))
  return Math.max(innerSolar, deepSpace, outside)
}
// Bounded local point clouds. A fresh seed for each scene keeps reverse passages in register.
export function makeStructure(kind: Structure, dense: boolean) {
  let seed = kind === 'disk' ? 428 : kind === 'cluster' ? 271 : 921
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const normal = () => (random() + random() + random() + random() - 2) * 1.72
  const positions: number[] = [],
    colors: number[] = [],
    diameters: number[] = []
  const point = (
    x: number,
    y: number,
    z: number,
    warm: number,
    power: number,
    size: number,
  ) => {
    positions.push(x, y, z)
    colors.push(
      (0.46 + 0.53 * warm) * power,
      (0.6 + 0.19 * warm) * power,
      (0.97 - 0.47 * warm) * power,
    )
    diameters.push(kind === 'web' ? size * 1.55 : size)
  }
  const galaxy = (
    cx: number,
    cy: number,
    cz: number,
    size: number,
    count: number,
    angle: number,
    squash: number,
  ) => {
    const cs = Math.cos(angle),
      sn = Math.sin(angle)
    for (let i = 0; i < count; i++) {
      const core = random() < 0.24,
        r = core
          ? Math.sqrt(-Math.log(Math.max(0.00001, random()))) * 0.12
          : Math.sqrt(random()) * 0.98
      const arm = i % 4
      const spur = !core && random() < 0.18
      const phi = core
        ? random() * 6.283
        : arm * 1.571 +
          r * (5.35 + 0.38 * Math.sin(arm * 2.1)) +
          0.17 * Math.sin(r * 8 + arm) +
          normal() * (0.1 + r * 0.22) +
          (spur ? 0.32 + 0.28 * Math.sin(r * 9 + arm) : 0)
      const u = r * Math.cos(phi) * (core ? 1.35 : 1),
        v = r * Math.sin(phi),
        height = normal() * (core ? 0.058 : 0.016) * (1.1 - r * 0.5)
      const x = (u * cs - v * squash * sn) * size,
        y = (u * sn + v * squash * cs + height) * size
      point(
        cx + x,
        cy + y,
        cz + v * size * (1 - squash) * 0.52,
        core ? 0.86 + random() * 0.14 : 0.14 + random() * 0.63,
        (core ? 0.53 : 0.31) + random() * 0.6,
        core ? 0.9 + random() * 1.7 : 0.7 + random() * 1.7,
      )
    }
  }
  if (kind === 'disk')
    galaxy(0.15, 0.05, 0, 1.16, dense ? 38000 : 16000, 0.2, 0.45)
  else if (kind === 'cluster') {
    for (let i = 0; i < (dense ? 175 : 100); i++) {
      const inner = i < 38,
        x = inner ? normal() * 0.42 : normal() * 1.13,
        y = inner ? normal() * 0.25 : normal() * 0.7
      const radius = (0.012 + 0.11 * random() ** 3) * (inner ? 1.15 : 1)
      galaxy(
        x,
        y,
        normal() * 0.6,
        radius,
        Math.round(27 + radius * (dense ? 4100 : 2100)),
        random() * 3.14,
        0.23 + random() * 0.56,
      )
    }
  } else {
    const knots = Array.from(
      { length: 86 },
      () =>
        [
          random() * 4.7 - 2.35,
          random() * 2.5 - 1.25,
          random() * 2.3 - 1.15,
        ] as const,
    )
    for (let i = 0; i < knots.length; i++) {
      const a = knots[i]!
      const neighbors = knots
        .map((b, j) => ({
          j,
          d: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2,
        }))
        .filter((v) => v.j !== i)
        .sort((u, v) => u.d - v.d)
        .slice(0, 4)
      for (const { j } of neighbors) {
        if (j < i) continue
        const b = knots[j]!,
          bend = 0.09 * normal()
        for (let h = 0; h < (dense ? 240 : 115); h++) {
          const t = random(),
            curve = Math.sin(Math.PI * t),
            spread = 0.009 + 0.024 * curve
          point(
            a[0] + (b[0] - a[0]) * t + normal() * spread,
            a[1] + (b[1] - a[1]) * t + bend * curve + normal() * spread,
            a[2] + (b[2] - a[2]) * t + normal() * spread,
            0.12 + random() * 0.37,
            0.39 + random() * 0.49,
            0.8 + random() * 1.4,
          )
        }
      }
      for (let k = 0; k < (dense ? 94 : 40); k++) {
        const spread = random() ** 2 * 0.069
        point(
          a[0] + normal() * spread,
          a[1] + normal() * spread,
          a[2] + normal() * spread,
          0.76 + random() * 0.24,
          0.43 + random() * 0.54,
          1 + random() * 1.6,
        )
      }
    }
  }
  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
    diameters: new Float32Array(diameters),
  }
}
