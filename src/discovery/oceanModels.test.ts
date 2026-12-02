import { describe, expect, it } from 'vitest'
import {
  CHALLENGER_DEPTH_METERS,
  EVEREST_HEIGHT_METERS,
  compareEverest,
  sampleMigration,
  sampleOcean,
} from './oceanModels'

describe('ocean observations', () => {
  it('adds one atmosphere to the hydrostatic estimate and reproduces the scale of the 2015 mooring', () => {
    expect(sampleOcean(0).absolutePressureAtm).toBe(1)
    // Dziak et al.: 11,161.4 dbar of gauge pressure at 10,829.7 m.
    const observedMPa = 11161.4 * 0.01 + 0.101325
    expect(
      Math.abs(sampleOcean(10829.7).absolutePressureMPa - observedMPa) /
        observedMPa,
    ).toBeLessThan(0.01)
    expect(sampleOcean(6000).absolutePressureMPa).toBeGreaterThan(
      sampleOcean(4500).absolutePressureMPa,
    )
    expect(sampleOcean(Infinity)).toEqual(sampleOcean(0))
    expect(sampleOcean(20000)).toEqual(sampleOcean(CHALLENGER_DEPTH_METERS))
  })
  it('attenuates solar light through twilight and excludes it throughout the aphotic zones', () => {
    expect(sampleOcean(200).sunlightFraction).toBeCloseTo(0.01, 6)
    expect(sampleOcean(600).sunlightFraction).toBeLessThan(
      sampleOcean(200).sunlightFraction,
    )
    expect(sampleOcean(999).sunlightFraction).toBeGreaterThan(0)
    for (const depth of [1000, 2200, 4500, 10935])
      expect(sampleOcean(depth).sunlightFraction).toBe(0)
  })
  it('interpolates an in-situ temperature through the thermocline and deep water', () => {
    expect(sampleOcean(400).temperatureC).toBe(11)
    expect(sampleOcean(4500).temperatureC).toBe(1.5)
    expect(sampleOcean(10935).temperatureC).toBe(2.45)
  })
  it('returns the same school through dawn and dusk on a cyclic local clock', () => {
    expect(sampleMigration(24)).toEqual(sampleMigration(0))
    expect(sampleMigration(-1)).toEqual(sampleMigration(23))
    expect(sampleMigration(12).depthMeters).toBe(600)
    expect(sampleMigration(0).depthMeters).toBe(80)
    expect(sampleMigration(6).depthMeters).toBe(sampleMigration(18).depthMeters)
    expect(sampleMigration(6).phase).toBe('Descending at dawn')
    expect(sampleMigration(18).phase).toBe('Ascending at dusk')
  })
  it('compares vertical intervals from a common zero', () => {
    expect(compareEverest(EVEREST_HEIGHT_METERS).summitClearanceMeters).toBe(0)
    expect(
      compareEverest(CHALLENGER_DEPTH_METERS).summitClearanceMeters,
    ).toBeCloseTo(2086.14)
    expect(compareEverest(CHALLENGER_DEPTH_METERS).everestFraction).toBeCloseTo(
      1.236,
      3,
    )
  })
})
