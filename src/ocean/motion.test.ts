import { describe, expect, it } from 'vitest'
import { advance, createFlight, heightAt } from './motion'
describe('connected passage', () => {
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
