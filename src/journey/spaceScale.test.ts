import { describe, it, expect } from 'vitest'
import { distanceLabel, spaceScale } from './spaceScale'
import { soundMix } from '../audio/mix'
import { worldFrame } from '../render/worldFrame'
import {
  structureWeight,
  surfaceVisibility,
} from '../render/galaxyDistribution'
import { narrationAt } from '../environments/narration'

describe('space journey reference frames', () => {
  it('names each new origin and changes units without using camera coordinates as measurements', () => {
    expect(distanceLabel(3, 0)).toEqual({
      value: '420',
      unit: 'km',
      reference: 'Mean sea level',
    })
    expect(distanceLabel(4, 0)).toEqual({
      value: '384,400',
      unit: 'km',
      reference: 'Earth center',
    })
    expect(distanceLabel(5, 0)).toEqual({
      value: '5.2',
      unit: 'AU',
      reference: 'From Sun',
    })
    expect(distanceLabel(5.63, 0).value).toBe('4.24')
    expect(distanceLabel(7, 0)).toEqual({
      value: '46',
      unit: 'Gly',
      reference: 'Survey scale today',
    })
  })
  it('holds the route while inspecting, retraces the range and silences the atmospheric bed', () => {
    expect(spaceScale(5.15).meters).toBeGreaterThan(spaceScale(5).meters)
    expect(worldFrame(5, 6, 'Nebula')?.index).toBe(6)
    expect(worldFrame(5, null, 'Nebula')).toBeNull()
    expect(worldFrame(6, null, 'TRAPPIST-1 e')?.index).toBe(10)
    expect(soundMix(0, false).fieldLevel).toBeGreaterThan(0)
    for (const p of [2, 3, 4, 5, 6, 7])
      expect(soundMix(p, true).fieldLevel).toBe(0)
    expect(structureWeight('web', 7, false)).toBe(0)
    expect(structureWeight('web', 7, true)).toBe(1)
  })
  it('passes Jupiter before approaching Saturn from either direction', () => {
    const samples = [5, 5.04, 5.082, 5.084, 5.12, 5.19, 5.26, 5.3]
    for (const p of [...samples, ...[...samples].reverse()]) {
      const saturn = worldFrame(p, null, 'Nebula')
      if (saturn) expect(surfaceVisibility(5, p)).toBe(0)
      else if (p <= 5.04) expect(surfaceVisibility(5, p)).toBeGreaterThan(0)
    }
    expect(worldFrame(5.19, null, 'Nebula')!.radius).toBeGreaterThan(
      worldFrame(5.26, null, 'Nebula')!.radius,
    )
  })
  it('encounters the outer atmosphere, heliosphere and galaxy cluster at their respective scales', () => {
    expect(narrationAt(3.2).title).toBe('The outer air')
    expect(narrationAt(5.36).title).toBe('Beyond the solar wind')
    expect(narrationAt(5.53).title).toBe('Distant comets')
    expect(narrationAt(6.68).title).toBe('The Virgo cluster')
  })
})
