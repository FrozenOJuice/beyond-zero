import { describe, expect, it } from 'vitest'
import { soundMix } from './mix'

describe('journey sound mix', () => {
  it('keeps wind and water below the upper-air cutoff, independently of the score switch', () => {
    expect(soundMix(-5, false).fieldLevel).toBe(1)
    expect(soundMix(1.4, false).fieldLevel).toBeCloseTo(0.5)
    for (const p of [1.8, 2, 3, 4, 5, 6, 7]) {
      expect(soundMix(p, true).fieldLevel).toBe(0)
      expect(soundMix(p, false).scoreGains.every((g) => g === 0)).toBe(true)
    }
    for (const p of [-5, 0, 1, 1.8]) {
      expect(soundMix(p, true).scoreGains.every((g) => g === 0)).toBe(true)
    }
  })
  it('voicing and the layered field distinguish all thirteen stations with headroom', () => {
    const colors = new Set<string>()
    for (let p = -5; p <= 7; p++) {
      const v = soundMix(p, true)
      colors.add(JSON.stringify(v))
      expect(v.scoreGains.reduce((sum, g) => sum + g, 0)).toBeLessThan(0.15)
    }
    expect(colors.size).toBe(13)
    expect(soundMix(-1, false).grains).toBeGreaterThan(
      soundMix(-2, false).grains,
    )
    expect(soundMix(-5, false).grains).toBe(0)
    expect(soundMix(1, true).band).toBeGreaterThan(soundMix(0, true).band)
  })
  it('retraces a continuous score and field across every anchor and the mixed-medium boundary', () => {
    for (const p of [-5, -4, -3, -2, -1, 0, 1, 1.8, 2, 3, 4, 5, 6, 7]) {
      const a = soundMix(p - 0.00001, true)
      const b = soundMix(p + 0.00001, true)
      expect(a.fieldLevel).toBeCloseTo(b.fieldLevel, 7)
      expect(a.band).toBeCloseTo(b.band, 4)
      expect(a.current).toBeCloseTo(b.current, 7)
      a.scoreGains.forEach((level, i) =>
        expect(level).toBeCloseTo(b.scoreGains[i]!, 7),
      )
    }
    expect(soundMix(20, true)).toEqual(soundMix(7, true))
    expect(soundMix(-20, true)).toEqual(soundMix(-5, true))
  })
})
