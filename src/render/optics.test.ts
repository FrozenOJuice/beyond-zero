import { describe, it, expect } from 'vitest'
import { opticalFrame } from './optics'
describe('optical transitions', () => {
  it('keeps the waterline off screen at the origin and after immersion', () => {
    expect(opticalFrame(0).waterline).toBeLessThan(0)
    expect(opticalFrame(-0.46).waterline).toBeGreaterThan(1)
    expect(opticalFrame(-1).reef).toBe(1)
  })
  it('passes through cloud mist with clear endpoints', () => {
    expect(opticalFrame(0).cloud).toBe(0)
    expect(opticalFrame(0.49).mist).toBeGreaterThan(0.98)
    expect(opticalFrame(1).cloud).toBe(1)
    expect(opticalFrame(1).mist).toBeCloseTo(0)
  })
  it('retraces both crossings without discontinuities', () => {
    const positions = Array.from({ length: 201 }, (_, i) => (i - 100) / 100)
    const frames = positions.map(opticalFrame)
    expect(positions.reverse().map(opticalFrame).reverse()).toEqual(frames)
    frames.slice(1).forEach((f, i) => {
      expect(Math.abs(f.waterline - frames[i]!.waterline)).toBeLessThan(0.05)
      expect(Math.abs(f.cloud - frames[i]!.cloud)).toBeLessThan(0.03)
    })
  })
})
