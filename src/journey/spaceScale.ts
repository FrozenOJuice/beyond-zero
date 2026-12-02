import {
  AU_METERS,
  LIGHT_YEAR_METERS,
  EARTH_RADIUS_METERS,
  spaceEnvironments,
} from '../environments/space'

// Rebase in physical space at each datum change. The GPU uses only the
// dimensionless interval; it never receives the difference of two astronomical positions.
const moon = spaceEnvironments[2].meters
const jupiter = spaceEnvironments[3].meters
type Datum =
  'Mean sea level' | 'Earth center' | 'From Sun' | 'Survey scale today'
const logBetween = (a: number, b: number, t: number) =>
  t <= 0
    ? a
    : t >= 1
      ? b
      : Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t)
const solarRoute = [
  [5, jupiter],
  [5.15, 9.54 * AU_METERS],
  [5.28, 30 * AU_METERS],
  [5.36, 122 * AU_METERS],
  [5.53, 50000 * AU_METERS],
  [5.63, 4.24 * LIGHT_YEAR_METERS],
  [5.76, 40 * LIGHT_YEAR_METERS],
  [6, spaceEnvironments[4].meters],
] as const
const cosmicRoute = [
  [6, spaceEnvironments[4].meters],
  [6.27, 100000 * LIGHT_YEAR_METERS],
  [6.49, 2.5e6 * LIGHT_YEAR_METERS],
  [6.68, 54e6 * LIGHT_YEAR_METERS],
  [6.88, 1e9 * LIGHT_YEAR_METERS],
  [7, spaceEnvironments[5].meters],
] as const
function alongRoute(p: number, route: readonly (readonly [number, number])[]) {
  const i = route.findIndex(([anchor]) => p <= anchor)
  if (i < 0) return route[route.length - 1]![1]
  if (i === 0) return route[0]![1]
  const [left, a] = route[i - 1]!,
    [right, b] = route[i]!
  return logBetween(a, b, (p - left) / (right - left))
}
export function spaceScale(position: number): { meters: number; datum: Datum } {
  if (position <= 2)
    return {
      meters: logBetween(3000, 150000, position - 1),
      datum: 'Mean sea level',
    }
  if (position <= 3)
    return {
      meters: logBetween(150000, 420000, position - 2),
      datum: 'Mean sea level',
    }
  if (position <= 4)
    return {
      meters: logBetween(420000 + EARTH_RADIUS_METERS, moon, position - 3),
      datum: 'Earth center',
    }
  if (position <= 5)
    return {
      meters: logBetween(AU_METERS + moon, jupiter, position - 4),
      datum: 'From Sun',
    }
  if (position <= 6) {
    // Give each encounter a local camera interval, independently of the physical span.

    return { meters: alongRoute(position, solarRoute), datum: 'From Sun' }
  }
  return {
    meters: alongRoute(position, cosmicRoute),
    datum: 'Survey scale today',
  }
}
export function distanceLabel(position: number, localMeters: number) {
  if (position <= 1)
    return {
      value:
        (localMeters > 0 ? '+' : localMeters < 0 ? '−' : '') +
        Math.abs(localMeters).toLocaleString('en-US'),
      unit: 'm',
      reference:
        localMeters < 0
          ? 'Depth'
          : localMeters === 0
            ? 'Sea level'
            : 'Altitude',
    }
  const { meters, datum } = spaceScale(position)
  let scale = 1000,
    unit = 'km',
    digits = meters < 1e5 ? 1 : 0
  if (datum === 'From Sun' || datum === 'Survey scale today') {
    const ly = meters / LIGHT_YEAR_METERS
    if (ly >= 1e9) {
      scale = 1e9 * LIGHT_YEAR_METERS
      unit = 'Gly'
      digits = 2
    } else if (ly >= 1e6) {
      scale = 1e6 * LIGHT_YEAR_METERS
      unit = 'Mly'
      digits = 2
    } else if (ly >= 1) {
      scale = LIGHT_YEAR_METERS
      unit = 'ly'
      digits = ly < 10 ? 2 : 0
    } else {
      scale = AU_METERS
      unit = 'AU'
      digits = meters / scale < 10 ? 2 : 0
    }
  }
  return {
    value: (meters / scale).toLocaleString('en-US', {
      maximumFractionDigits: digits,
    }),
    unit,
    reference: datum,
  }
}
