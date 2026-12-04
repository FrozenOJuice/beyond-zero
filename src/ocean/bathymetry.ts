import { ease, laneX, laneY } from './transect'
function reefRelief(x: number, z: number) {
  const channel = x - 2 * Math.sin(z * 0.17)
  const shoulder = 1 - Math.exp(-channel * channel * 0.057)
  return (
    -16.9 +
    shoulder * (1.75 + 1.35 * Math.sin(z * 0.3 + x * 0.16)) +
    0.83 * Math.sin(x * 0.35 - z * 0.14) +
    0.3 * Math.sin(z * 0.72 + x * 0.38)
  )
}

// Axial sounding of the illustrated route. Clearances shape the shelf edge,
// pelagic basin, whale-fall terrace and trench thalweg in optical coordinates.
const profile = [
  [0, 4],
  [3, 4.8],
  [9, 12],
  [16, 40],
  [27, 87],
  [39, 72],
  [48, 25],
  [52.4, 4.8],
  [54.4, 5.8],
  [60, 27],
  [67, 20],
  [76, 13],
  [82, 2.25],
] as const
function clearance(s: number) {
  for (let i = 1; i < profile.length; i++) {
    const [a, h] = profile[i - 1]!,
      [b, k] = profile[i]!
    if (s <= b) return h + (k - h) * ease(a, b, s)
  }
  return 2.25
}
export function floorHeight(x: number, z: number) {
  const shelf = reefRelief(x, z)
  if (z >= -13) return shelf
  // Invert the optical forward track, outside its shallow entry curve.
  const u = (-z - 7.58) / 6
  const s = (u + Math.sqrt(u * u + 3.4 * u)) / 2
  const turn = ease(72, 88, s)
  const sidePass = ease(56, 65, s) * (1 - ease(76, 82, s))
  const axis =
    laneX(s) +
    sidePass * (11 + 4 * Math.sin(s * 0.36)) +
    turn * (11 * Math.sin((s - 81) * 0.34) + 4 * Math.sin((s - 79) * 0.16))
  const cross = x - axis,
    lateral = Math.abs(cross)
  const trench = ease(49, 65, s)
  const width =
    11 +
    4 * Math.cos(s * 0.24) +
    3 * Math.sin(s * 0.61) +
    2 * Math.sin(z * 0.18 + cross * 0.06)
  const wall =
    ease(width, width + 34, lateral) *
    (56 + 27 * Math.sin(s * 0.28 + cross * 0.013) + 18 * Math.cos(s * 0.57)) *
    trench
  const shelfWall =
    ease(10, 39, -cross) *
    ease(1, 10, s) *
    (1 - ease(27, 45, s)) *
    (19 + 12 * Math.cos(s * 0.36))
  const relief =
    Math.sin(x * 0.29 + z * 0.093) * 1.6 +
    Math.cos(z * 0.17 - x * 0.13) * 1.9 +
    Math.sin(x * 0.71 + Math.sin(z * 0.42)) * 0.44
  const layers =
    3.8 * Math.sin(z * 0.18 + x * 0.27 + Math.sin(z * 0.056) * 3) +
    1.2 * Math.cos(x * 0.78 - z * 0.46)
  const plain = ease(44, 50, s) * (1 - ease(56.7, 62, s))
  const raw = laneY(Math.min(s, 82)) - clearance(s)
  const basin = raw + (-286.7 - 0.075 * (s - 52) - raw) * plain
  const breakage = Math.sin(
    z * 0.105 + x * 0.22 + 1.3 * Math.cos(z * 0.073 - x * 0.064),
  )
  const flutes =
    (1 - Math.abs(breakage)) * 5.7 +
    1.85 * Math.sin(x * 0.64 + z * 0.32) * Math.cos(z * 0.297)
  const scarp =
    ease(5, 24, lateral) * trench * (flutes + 2.4 * Math.tanh(4 * breakage))
  // Follow the flank of a submarine ridge through bathypelagic water.
  // The open side of the track still looks out over the deeper basin.
  const ridgeRun = ease(15, 24, s) * (1 - ease(47, 53, s))
  const toe = -cross + 2.4 * Math.sin(s * 0.42) + 1.2 * Math.cos(z * 0.19)
  const ridge =
    ridgeRun *
    ease(2, 15, toe) *
    (clearance(s) + 29 + 8 * Math.sin(s * 0.64) + flutes)
  const bottom =
    basin +
    scarp +
    relief * (0.16 + 0.62 * ease(3, 15, lateral)) +
    wall +
    shelfWall +
    ridge +
    layers * ease(7, 26, lateral) * trench
  return shelf + (bottom - shelf) * ease(13, 32, -z)
}
