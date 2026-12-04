// Optical journey coordinates drive an editorial mix. These values are not acoustic measurements.
type WaterAndAir = {
  current: number
  cutoff: number
  wash: number
  band: number
  grains: number
  breathHz: number
}
const field: readonly WaterAndAir[] = [
  {
    current: 0.31,
    cutoff: 112,
    wash: 0.065,
    band: 325,
    grains: 0,
    breathHz: 0.046,
  }, // Trench floor
  {
    current: 0.4,
    cutoff: 175,
    wash: 0.12,
    band: 490,
    grains: 0.025,
    breathHz: 0.066,
  }, // Abyssal plain
  {
    current: 0.23,
    cutoff: 155,
    wash: 0.14,
    band: 705,
    grains: 0,
    breathHz: 0.085,
  }, // Open midnight water
  {
    current: 0.35,
    cutoff: 330,
    wash: 0.22,
    band: 930,
    grains: 0.035,
    breathHz: 0.074,
  }, // Twilight
  {
    current: 0.51,
    cutoff: 620,
    wash: 0.21,
    band: 1460,
    grains: 0.37,
    breathHz: 0.118,
  }, // Reef
  {
    current: 0.67,
    cutoff: 970,
    wash: 0.72,
    band: 1980,
    grains: 0.08,
    breathHz: 0.101,
  }, // Open swell
  {
    current: 0.22,
    cutoff: 840,
    wash: 0.59,
    band: 2630,
    grains: 0,
    breathHz: 0.061,
  }, // Cloud deck
]

// Six held voicings of an original underscore. Fixed pitches let common notes sustain through travel.
export const scorePitchesHz = [
  110, 146.832, 174.614, 220, 261.626, 329.628,
] as const
const voicings = [
  [0, 0, 0, 0.039, 0, 0.017], // Polar air: open fifth
  [0.043, 0, 0, 0.022, 0, 0.031], // Earth orbit: the bass enters
  [0, 0.038, 0, 0.019, 0, 0], // Earthrise: spare, unobscured fifth
  [0.043, 0.044, 0.032, 0.019, 0, 0], // Giant planets: low D-minor voicing
  [0, 0, 0.041, 0.022, 0.032, 0.015], // Stellar field: upper-register F major seventh
  [0, 0.055, 0, 0.036, 0, 0.024], // Frontier: D, A, E, no third
] as const

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}
const mix = (from: number, to: number, t: number) => from + (to - from) * t
export const silentAirPosition = 1.8

export function soundMix(position: number, spaceScore: boolean) {
  const p = Number.isFinite(position) ? Math.max(-5, Math.min(7, position)) : 0
  const near = Math.min(p, 1) + 5
  const i = Math.floor(near)
  const a = field[i]!
  const b = field[Math.min(i + 1, field.length - 1)]!
  const t = smooth(near - i)
  const sky = Math.max(0, p - 2)
  const j = Math.floor(sky)
  const start = voicings[j]!
  const end = voicings[Math.min(j + 1, voicings.length - 1)]!
  const scoreLevel = spaceScore
    ? smooth((p - silentAirPosition) / (2 - silentAirPosition))
    : 0
  return {
    fieldLevel: 1 - smooth((p - 1) / (silentAirPosition - 1)),
    current: mix(a.current, b.current, t),
    cutoff: mix(a.cutoff, b.cutoff, t),
    wash: mix(a.wash, b.wash, t),
    band: mix(a.band, b.band, t),
    grains: mix(a.grains, b.grains, t),
    breathHz: mix(a.breathHz, b.breathHz, t),
    scoreGains: start.map(
      (level, k) => scoreLevel * mix(level, end[k]!, smooth(sky - j)),
    ),
  }
}
