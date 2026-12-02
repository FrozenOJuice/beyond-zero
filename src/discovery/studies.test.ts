import { describe, expect, it } from 'vitest'
import {
  cloudDeck,
  sampleAir,
  sampleLight,
  sampleWind,
  studies,
  studyByEnvironment,
} from './studies'

describe('field studies', () => {
  it('pairs each environment with a cited study and retains existing journal keys', () => {
    expect(studyByEnvironment).toEqual({
      upper: 'polar-light',
      orbit: 'orbital-motion',
      moon: 'lunar-phases',
      solar: 'planet-atlas',
      stellar: 'stellar-lives',
      cosmos: 'ancient-light',
      surface: 'wind-and-swell',
      twilight: 'night-migration',
      midnight: 'living-light',
      abyss: 'whale-fall',
      hadal: 'trench-pressure',
      air: 'weather-layer',
      reef: 'fading-light',
    })
    for (const study of Object.values(studies)) {
      expect(study.initial).toBeGreaterThanOrEqual(study.min)
      expect(study.initial).toBeLessThanOrEqual(study.max)
      expect(new URL(study.source.url).protocol).toBe('https:')
    }
  })
  it('increases short-wave roughness while the remote swell period stays fixed', () => {
    const calm = sampleWind(0)
    const windy = sampleWind(12)
    expect(calm.chopStrength).toBe(0)
    expect(windy.chopStrength).toBe(1)
    expect(windy.swellPeriodSeconds).toBe(calm.swellPeriodSeconds)
    expect(sampleWind(-1)).toEqual(calm)
    expect(sampleWind(15)).toEqual(windy)
  })
  it('reproduces the standard sea-level and 3 km conditions', () => {
    expect(sampleAir(0).temperatureC).toBeCloseTo(15, 3)
    expect(sampleAir(0).densityKgM3).toBeCloseTo(1.225, 3)
    expect(sampleAir(3000).densityKgM3).toBeCloseTo(0.909, 3)
    expect(sampleAir(0).pressureHpa).toBeCloseTo(1013.25, 2)
    expect(sampleAir(3000).temperatureC).toBeCloseTo(-4.49, 2)
    expect(sampleAir(3000).pressureHpa).toBeCloseTo(701.21, 1)
  })
  it('places the example cloud boundaries within the troposphere', () => {
    expect(sampleAir(cloudDeck.baseMeters - 1).layer).toBe('Below cloud base')
    expect(sampleAir(cloudDeck.baseMeters).layer).toBe('Inside cloud deck')
    expect(sampleAir(cloudDeck.topMeters).layer).toBe('Inside cloud deck')
    expect(sampleAir(cloudDeck.topMeters + 1).layer).toBe('Above cloud top')
  })
  it('starts with equal incident bands and reproduces the 12 m absorption comparison', () => {
    expect(sampleLight(0).bands.map((b) => b.transmission)).toEqual([1, 1, 1])
    expect(
      sampleLight(12).bands.map((b) => Math.round(100 * b.transmission)),
    ).toEqual([2, 51, 90])
    expect(sampleLight(12).bands.map((b) => b.wavelengthNm)).toEqual([
      650, 550, 450,
    ])
    expect(sampleLight(-1).depthMeters).toBe(0)
    expect(sampleLight(100).depthMeters).toBe(12)
  })
})
