import { describe, expect, it } from 'vitest'
import {
  AU_KM,
  EARTH_RADIUS_KM,
  LY_KM,
  PLANETS,
  SUN_RADIUS_KM,
  SYNODIC_MONTH_DAYS,
  sampleAurora,
  sampleCosmos,
  sampleMoon,
  sampleOrbit,
  sampleStar,
} from './spaceModels'

describe('space field studies', () => {
  it('varies a qualitative precipitation display within the sampled emission layers', () => {
    const quiet = sampleAurora(0)
    const active = sampleAurora(1)
    expect(active.precipitation).toBeGreaterThan(quiet.precipitation)
    expect(active.nitrogenAltitudeKm).toBeLessThan(active.oxygenAltitudeKm)
    expect(sampleAurora(2)).toEqual(active)
    expect(sampleAurora(NaN)).toEqual(quiet)
  })

  it('matches the ISS and geosynchronous regimes for spherical Earth', () => {
    const leo = sampleOrbit(400)
    const high = sampleOrbit(35_786)
    expect(leo.speedKmS).toBeCloseTo(7.67, 2)
    expect(leo.periodMinutes).toBeGreaterThan(90)
    expect(leo.periodMinutes).toBeLessThan(93)
    expect(high.speedKmS).toBeLessThan(leo.speedKmS)
    // The geostationary reference altitude uses equatorial Earth radius.
    expect(Math.abs(high.periodMinutes - 1436.07)).toBeLessThan(0.5)
    expect(sampleOrbit(-EARTH_RADIUS_KM)).toEqual(sampleOrbit(160))
  })

  it('returns geometry and illumination as seen from Earth through a cyclic lunation', () => {
    const sample = (fraction: number) =>
      sampleMoon(fraction * SYNODIC_MONTH_DAYS)
    expect(sample(0).name).toBe('New Moon')
    expect(sample(0.125).name).toBe('Waxing crescent')
    expect(sample(0.25).illuminatedFraction).toBeCloseTo(0.5, 8)
    expect(sample(0.5).illuminatedFraction).toBe(1)
    expect(sample(0.75).name).toBe('Last quarter')
    expect(sample(0.875).illuminatedFraction).toBeCloseTo(
      sample(0.125).illuminatedFraction,
      8,
    )
    expect(sample(-0.25).angleRad).toBeCloseTo(sample(0.75).angleRad, 8)
    expect(sample(1)).toEqual(sample(0))
  })

  it('keeps independently sourced solar distances, sizes and sidereal periods consistent', () => {
    expect(PLANETS.map((p) => p.name)).toEqual([
      'Mercury',
      'Venus',
      'Earth',
      'Mars',
      'Jupiter',
      'Saturn',
      'Uranus',
      'Neptune',
    ])
    for (const p of PLANETS) {
      expect(Math.abs(p.periodYears / p.orbitAu ** 1.5 - 1)).toBeLessThan(0.002)
    }
    expect(SUN_RADIUS_KM / EARTH_RADIUS_KM).toBeCloseTo(109.2, 1)
    expect(LY_KM / AU_KM).toBeCloseTo(63_241.08, 2)
  })

  it('traces representative single stars to different remnants without an exact fate claim', () => {
    expect(sampleStar(0.15).stages).toContain('Red dwarf')
    expect(sampleStar(1).stages).toContain('Red giant')
    expect(sampleStar(14).fate).toBe('Neutron star')
    expect(sampleStar(40).fate).toBe('Black hole')
    expect(sampleStar(14).note).toContain('illustrative')
    expect(sampleStar(Infinity)).toEqual(sampleStar(0.1))
  })

  it('separates light travel time from present distance under expansion', () => {
    expect(sampleCosmos(0)).toEqual({
      redshift: 0,
      lookbackGyr: 0,
      comovingGly: 0,
      emittedFraction: 1,
    })
    const one = sampleCosmos(1)
    expect(one.lookbackGyr).toBeCloseTo(7.95061, 4)
    expect(one.comovingGly).toBeCloseTo(11.09344, 4)
    expect(one.emittedFraction).toBe(0.5)
    const early = sampleCosmos(14)
    expect(early.lookbackGyr).toBeCloseTo(13.49964, 4)
    expect(early.comovingGly).toBeCloseTo(33.65894, 4)
    expect(sampleCosmos(200)).toEqual(early)
    expect(sampleCosmos(-1)).toEqual(sampleCosmos(0))
  })
})
