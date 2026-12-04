import { describe, expect, it } from 'vitest'
import {
  chart,
  encounterCenter,
  flightAim,
  summit,
  viewpoint,
  skyReading,
} from './route'

describe('connected ascent', () => {
  it('keeps the camera continuous across ruler, datum and encounter changes', () => {
    for (const q of [
      10, 12.12, 22, 32, 46, 49, 51, 66, 70.3, 84, 90, 91, 94, 101, 112,
    ]) {
      const a = viewpoint(q - 0.000001),
        b = viewpoint(q + 0.000001)
      expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) / a.unit).toBeLessThan(
        0.002,
      )
    }
    expect(chart(summit)).toBe(7)
    expect(skyReading(summit).reading.reference).toBe('Survey scale today')
  })
  it('passes clear of the lunar relief', () => {
    const moon = encounterCenter('moon')
    for (let q = 38; q <= 49; q += 0.01) {
      const v = viewpoint(q)
      expect(
        Math.hypot(v.x - moon.x, v.y - moon.y, v.z - moon.z),
      ).toBeGreaterThan(0.48)
    }
  })
  it('keeps the guided lunar sweep and outbound handoff on a continuous bearing', () => {
    let previous = flightAim(37.5, 0, 0)!.yaw
    let total = 0
    for (let q = 37.51; q < 50; q += 0.01) {
      const yaw = flightAim(q, 0, 0)!.yaw
      const turn = Math.atan2(
        Math.sin(yaw - previous),
        Math.cos(yaw - previous),
      )
      expect(Math.abs(turn)).toBeLessThan(0.05)
      total += Math.abs(turn)
      previous = yaw
    }
    expect(total).toBeLessThan(Math.PI)
  })
})
