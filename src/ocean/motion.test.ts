import { describe, expect, it } from 'vitest'
import { advance, createFlight, flyToArea, heightAt, travelTo } from './motion'
import {
  lowestTravel,
  stationAtDepth,
  laneY,
  laneZ,
  laneX,
  depthBand,
} from './transect'
import { floorHeight } from './bathymetry'
import { CHALLENGER_DEPTH_METERS } from '../discovery/oceanModels'
describe('connected passage', () => {
  it('moves through intervening positions and reverses an area flight from the current view', () => {
    const flight = createFlight()
    flyToArea(flight, -20)
    expect(flight.q).toBe(0)
    advance(flight, 0.5)
    const midpoint = flight.q
    expect(midpoint).toBeLessThan(0)
    expect(midpoint).toBeGreaterThan(-20)
    flyToArea(flight, 12)
    expect(flight.q).toBe(midpoint)
    advance(flight, 0.5)
    expect(flight.q).toBeGreaterThan(midpoint)
    advance(flight, 2)
    expect(flight.q).toBe(12)
    expect(flight.areaFlight).toBeNull()
  })

  it('hands an area flight back to manual thrust and honors reduced motion', () => {
    const flight = createFlight()
    flyToArea(flight, 32)
    flight.held = -1
    advance(flight, 1 / 60)
    expect(flight.areaFlight).toBeNull()
    expect(flight.q).toBeLessThan(0)
    flight.reduced = true
    flyToArea(flight, 32)
    expect(flight.q).toBe(32)
    expect(flight.areaFlight).toBeNull()
  })

  it('coasts after release and reverses before reaching a boundary', () => {
    const f = createFlight()
    f.held = 1
    for (let i = 0; i < 30; i++) advance(f, 1 / 60)
    const start = f.q
    f.held = 0
    advance(f, 1 / 60)
    expect(f.q).toBeGreaterThan(start)
    expect(f.velocity).toBeGreaterThan(0)
    f.held = -1
    for (let i = 0; i < 120; i++) advance(f, 1 / 60)
    expect(heightAt(f.q)).toBeLessThan(0)
  })
  it('can look vertically in either direction above the cloud bank', () => {
    const flight = createFlight()
    flight.q = 10
    flight.reduced = true
    for (const pitch of [-Math.PI / 2, Math.PI / 2]) {
      flight.pitch = pitch
      advance(flight, 1 / 60)
      expect(flight.tilt).toBeCloseTo(pitch)
    }
  })
  it('keeps ambient motion at rest and freezes it for reduced motion', () => {
    const f = createFlight()
    advance(f, 0.05)
    expect(f.q).toBe(0)
    expect(f.time).toBe(0.05)
    f.reduced = true
    advance(f, 0.05)
    expect(f.time).toBe(0.05)
  })
})

describe('ocean sounding and optical route', () => {
  it('retains the shallow calibration and reaches the published floor monotonically', () => {
    expect(heightAt(-10)).toBeCloseTo(1.5 + 17 * Math.expm1(-2), 10)
    expect(heightAt(lowestTravel)).toBe(-CHALLENGER_DEPTH_METERS)
    for (let q = 0; q > lowestTravel; q -= 0.125)
      expect(heightAt(q - 0.125)).toBeLessThan(heightAt(q))
    for (const d of [200, 600, 1000, 2200, 4500, 6000, 10935]) {
      expect(-heightAt(-10 - stationAtDepth(d))).toBeCloseTo(d, 2)
    }
  })
  it('approaches the floor and traverses the shelf and trench without reversing the optical path', () => {
    for (let s = 0; s <= 82; s += 0.25) {
      expect(laneY(s)).toBeGreaterThan(floorHeight(laneX(s), laneZ(s)))
      expect(laneY(s + 0.01)).toBeLessThanOrEqual(laneY(s))
      expect(laneZ(s + 0.01)).toBeLessThan(laneZ(s))
    }
    expect(laneY(82) - floorHeight(laneX(82), laneZ(82))).toBeLessThan(3)
    expect(depthBand(10935).place).toBe('Challenger Deep')
    expect(depthBand(1000).study).toBe('living-light')
  })
  it('can reverse after sustained thrust against the floor', () => {
    const flight = createFlight()
    flight.q = lowestTravel
    flight.held = -1
    for (let i = 0; i < 120; i++) advance(flight, 1 / 60)
    expect(flight.q).toBe(lowestTravel)
    flight.held = 1
    for (let i = 0; i < 20; i++) advance(flight, 1 / 60)
    expect(flight.q).toBeGreaterThan(lowestTravel)
  })
  it('looks uphill toward the left flank on the reefward return', () => {
    for (const depth of [1000, 2500, 7000, 10000]) {
      const flight = createFlight()
      flight.q = -10 - stationAtDepth(depth)
      flight.reduced = true
      advance(flight, 1 / 60)
      expect(Math.cos(flight.heading)).toBeLessThan(0)
      expect(Math.sin(flight.heading)).toBeLessThan(0)
      expect(flight.tilt).toBeGreaterThan(0)
    }
  })
})

describe('guided space flight', () => {
  function crossing(start: number, end: number) {
    const flight = createFlight()
    const direction = Math.sign(end - start)
    Object.assign(flight, {
      q: start,
      held: direction,
      velocity: 3.3 * direction,
      returning: direction < 0 ? 1 : 0,
    })
    for (let frame = 1; frame <= 2400; frame++) {
      advance(flight, 1 / 60)
      if (direction * (flight.q - end) >= 0) return frame / 60
    }
    throw new Error('Flight did not reach the requested position')
  }
  it('allows a readable close pass and a shorter transfer in both directions', () => {
    for (const sign of [-1, 1]) {
      for (const q of [51, 53, 55, 57, 66, 70.3, 75, 79]) {
        const approach = crossing(q - sign * 1.2, q - sign * 0.5)
        const pass = crossing(q - sign * 0.35, q + sign * 0.35)
        expect(approach).toBeLessThan(1.6)
        expect(pass).toBeGreaterThan(0.95)
        expect(pass).toBeLessThan(1.6)
      }
    }
  })
  it('holds a manual inspection at rest and releases it on the next transfer', () => {
    const f = createFlight()
    Object.assign(f, { q: 53, yaw: 2, pitch: 0.8 })
    advance(f, 1 / 60)
    expect(f.yaw).toBe(2)
    f.looking = true
    travelTo(f, 53.2)
    expect(f.pitch).toBe(0.8)
    f.looking = false
    travelTo(f, 55)
    expect(Math.abs(f.yaw)).toBeLessThan(0.09)
    expect(Math.abs(f.pitch)).toBeLessThan(0.04)
    expect(crossing(53, 55)).toBeLessThan(4)
  })
  it('moves faster through the orbital return corridor than the outward climb', () => {
    expect(crossing(32, 10)).toBeLessThan(crossing(10, 32) * 0.65)
  })
  it('takes more than eight seconds to return from the Moon to the ISS under sustained input', () => {
    const returnTime = crossing(46, 32)
    expect(returnTime).toBeGreaterThan(8)
    expect(returnTime).toBeLessThan(crossing(32, 46))
  })
})
