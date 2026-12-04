import { distanceLabel, spaceScale } from '../journey/spaceScale'
import { EARTH_RADIUS_METERS, spaceEnvironments } from '../environments/space'
import { skyStudiesByEnvironment } from '../discovery/spaceStudies'

export const summit = 112
const stops = [
  [12.12, 1],
  [22, 2],
  [32, 3],
  [33.4, 3.001],
  [46, 4],
  [66, 5],
  [70.3, 5.15],
  [75, 5.23],
  [79, 5.28],
  [81, 5.36],
  [84, 5.63],
  [94, 6],
  [97, 6.27],
  [101, 6.49],
  [106, 6.68],
  [112, 7],
] as const
export function chart(q: number) {
  for (let i = 1; i < stops.length; i++) {
    const [a, v] = stops[i - 1]!,
      [b, w] = stops[i]!
    if (q <= b) {
      const t = Math.max(0, (q - a) / (b - a))
      return v + (w - v) * (a === 33.4 ? 1 - (1 - t) ** 2.5 : t)
    }
  }
  return 7
}
export function skyReading(q: number) {
  const p = chart(q),
    zone =
      spaceEnvironments[
        p < 2.45
          ? 0
          : q < 37.5
            ? 1
            : q < 49
              ? 2
              : p < 5.36
                ? 3
                : p < 6.18
                  ? 4
                  : 5
      ]!
  let reading = distanceLabel(p, 3000)
  // The inner-system detour turns sunward before turning out toward Mars.
  if (q > 46 && q < 66) {
    const distances = [
      [46, 1.00257],
      [51, 0.39],
      [53, 0.05],
      [55, 0.72],
      [57, 1.52],
      [66, 5.2],
    ] as const
    for (let i = 1; i < distances.length; i++) {
      const [a, r] = distances[i - 1]!,
        [b, s] = distances[i]!
      if (q > b) continue
      const au = r * (s / r) ** ((q - a) / (b - a))
      reading = {
        value: au.toLocaleString('en-US', { maximumFractionDigits: 2 }),
        unit: 'AU',
        reference: 'From Sun',
      }
      break
    }
  }
  return {
    place:
      q >= 30.9 && q <= 33.4
        ? 'International Space Station'
        : q >= 86.7 && q <= 89.5
          ? 'Star-forming nebula'
          : q >= 94 && q < 97
            ? 'Milky Way – galactic outskirts'
            : q >= 97 && q < 101
              ? 'Beyond the Milky Way'
              : q < 15.62
                ? 'Lower atmosphere'
                : zone.id === 'solar'
                  ? 'Solar system'
                  : zone.id === 'moon'
                    ? 'Lunar passage'
                    : zone.title,
    plate: zone.image.slice(7, -5),
    study: skyStudiesByEnvironment[zone.id],
    reading,
  }
}
// Earth radii in the near field. Beyond lunar orbit a growing camera-local
// ruler preserves small flyby offsets before any values reach GPU floats.
// Fixed encounter locations, with additional samples on both sides of the
// major flybys to slow the camera as angular size increases.
export const planets = [
  ['mercury', 51, 0.18, -1],
  ['venus', 55, 0.55, 1],
  ['mars', 57, 0.83, -1],
  ['sun', 53, 1.15, 1],
  ['jupiter', 66, 4.5, 1],
  ['saturn', 70.3, 7, -1],
  ['uranus', 75, 12, 1],
  ['neptune', 79, 15, -1],
] as const

// The local optical length at each end controls how steadily the body's
// angular diameter grows. Log odds distribute travel across the whole leg.
const track = [
  [46, 0, 0.3],
  [49, 1, 0.8],
  [51, 18, 1.1],
  [53, 45, 6.9],
  [55, 80, 3.3],
  [57, 135, 5],
  [66, 458, 27],
  [70.3, 1200, 42],
  [75, 2560, 72],
  [79, 4980, 90],
  [84, 32000, 300],
  [88, 90000, 8000],
  [91, 150000, 15000],
] as const
function outbound(q: number) {
  if (q <= 46) return 0
  for (let i = 1; i < track.length; i++) {
    const [a, x, near] = track[i - 1]!,
      [b, y, far] = track[i]!
    if (q > b) continue
    const length = y - x
    const t = (q - a) / (b - a)
    const startOdds = near / (length + far)
    const endOdds = (length + near) / far
    const odds = startOdds * (endOdds / startOdds) ** t
    return x + (odds * (length + far) - near) / (1 + odds)
  }
  return 150000 + (q - 91) * 21000
}
// The Moon stays fixed while the observer sweeps past its near-side limb.
const lunarDistance = spaceScale(4).meters / EARTH_RADIUS_METERS
const moonCenter = {
  x: lunarDistance * 0.14 * Math.sin(1.15),
  y: lunarDistance * Math.cos(1.15),
  z: lunarDistance * Math.sin(1.15),
}
export function viewpoint(q: number, time = 0) {
  const p = chart(q)
  const h =
    q <= 12.12 ? 1.5 + 7 * Math.expm1(q / 2) : spaceScale(Math.min(p, 4)).meters
  const r = p <= 3 ? 1 + h / EARTH_RADIUS_METERS : h / EARTH_RADIUS_METERS
  const turn = Math.min(1, Math.max(0, p - 3))
  const a = 1.15 * turn * turn * (3 - 2 * turn)
  const remaining = Math.max(0, lunarDistance - r)
  const d = outbound(q)
  const pull = Math.max(0, q - 90),
    retreat = 120000 * Math.expm1(pull * 0.4)
  const unit = Math.max(0.05, r * 0.045, d * 0.055, retreat * 0.045)
  const drift = Math.min(1, Math.max(0, (q - 49) / 12)) * unit * 0.09
  const eye = {
    x:
      drift * Math.sin(time * 0.18) +
      1.65 * d * Math.exp(-d / 240) +
      r * 0.14 * Math.sin(a) +
      d * (0.31 + 0.16 * Math.sin(Math.log1p(d) * 0.87)),
    y:
      drift * Math.sin(time * 0.11) * 0.37 +
      r * Math.cos(a) +
      d * 0.025 +
      retreat * 0.1,
    z: r * Math.sin(a) - d * 0.91 + retreat,
    unit,
  }
  if (q > 40 && q < 50) {
    const blend = ramp((q - 40) / 3) * (1 - ramp(q - 49))
    const progress = Math.min(1, Math.max(0, (q - 43) / 5))
    const angle = 0.19 + 2.36 * progress
    const radius = 0.54 + remaining
    const departure = q > 48 ? d - outbound(48) : 0
    eye.x +=
      (moonCenter.x -
        radius * Math.sin(angle) -
        departure * Math.cos(angle) -
        eye.x) *
      blend
    eye.y += (moonCenter.y + 0.1 - 0.35 * remaining - eye.y) * blend
    eye.z +=
      (moonCenter.z -
        radius * Math.cos(angle) +
        departure * Math.sin(angle) -
        eye.z) *
      blend
  }
  return eye
}

// Keep the subject registered to its actual world position through the close pass.
const subjects: { q: number; x: number; y: number; z: number }[] = planets.map(
  ([, q, r, side]) => {
    const p = viewpoint(q)
    return { q, x: p.x + 0.72 * side * r, y: p.y - 1.17 * r, z: p.z - 4.15 * r }
  },
)
const dwarf = viewpoint(84)
subjects.push({ q: 84, x: dwarf.x - 48, y: dwarf.y + 14, z: dwarf.z - 154 })
// Slow the close encounter and open up the throttle between subjects.
export function planetaryPace(q: number) {
  if (q <= 49 || q >= 84) return 1
  let closest = Infinity
  for (const body of subjects) closest = Math.min(closest, Math.abs(body.q - q))
  const transfer = 0.21 + 0.19 * ramp((q - 57) / 6)
  const inSystem = ramp(q - 49) * ramp((84 - q) / 3)
  const pass = 0.15
  const pace = pass + (transfer - pass) * ramp(closest / 0.55)
  return 1 + (pace - 1) * inSystem
}
subjects.sort((a, b) => a.q - b.q)
export function encounterCenter(kind: 'station' | 'moon') {
  if (kind === 'moon') return moonCenter
  const p = viewpoint(32)
  return {
    x: p.x + 0.0005,
    y: p.y - 0.0014,
    z: p.z - 0.0036,
  }
}
const stationCenter = encounterCenter('station')

function ramp(t: number) {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}
function angleTo(x: number, z: number, from: number) {
  const delta = Math.atan2(x, z) - from
  return from + Math.atan2(Math.sin(delta), Math.cos(delta))
}
export function flightAim(q: number, time: number, returning: number) {
  const station = q >= 29 && q < 34.5
  if (station || (q >= 34.5 && q < 49)) {
    const p = viewpoint(q)
    const center = station ? stationCenter : moonCenter
    // Aim along the illuminated limb at closest approach to keep a horizon in frame.
    const limb = station ? 0 : ramp((q - 42) / 3)
    const dx = center.x - p.x
    const dz = center.z - p.z
    const yaw = Math.atan2(dx, -dz)
    const pitch = Math.atan2(center.y - p.y + 0.065 * limb, Math.hypot(dx, dz))
    if (station)
      return { yaw, pitch, weight: ramp((q - 29) / 2) * ramp((34.5 - q) / 1.1) }
    // Hand the view directly to Mercury along the shorter turn.
    const next = subjects[0]!
    const handoff = ramp((q - 46.8) / 2)
    const nextYaw = angleTo(next.x - p.x, p.z - next.z, yaw)
    const nextPitch = Math.atan2(
      next.y - p.y,
      Math.hypot(next.x - p.x, next.z - p.z),
    )
    return {
      yaw: yaw + (nextYaw - yaw) * handoff,
      pitch: pitch + (nextPitch - pitch) * handoff,
      weight: ramp((q - 34.5) / 3),
    }
  }
  if (q < 48 || q > 87) return null
  const eye = viewpoint(q, time)
  const index = subjects.findIndex((body) => body.q >= q)
  const next = subjects[index < 0 ? subjects.length - 1 : index]!
  const previous =
    subjects[index < 0 ? subjects.length - 1 : Math.max(0, index - 1)]!
  const angle = (body: typeof next) =>
    Math.atan2(body.x - eye.x, eye.z - body.z)
  const tilt = (body: typeof next) =>
    Math.atan2(body.y - eye.y, Math.hypot(body.x - eye.x, body.z - eye.z))
  const span = next.q - previous.q
  // Keep a passing subject in view, then turn into the next leg of travel.
  const center = previous.q + 0.48 + (span - 0.96) * returning
  const t = Math.min(1, Math.max(0, (q - center + 0.28) / 0.56))
  const blend = t * t * (3 - 2 * t),
    a = angle(previous),
    turn = angle(next) - a
  const edge = Math.min(1, (87 - q) / 2)
  return {
    yaw: a + Math.atan2(Math.sin(turn), Math.cos(turn)) * blend,
    pitch: tilt(previous) + (tilt(next) - tilt(previous)) * blend,
    weight: edge * edge * (3 - 2 * edge),
  }
}
