import { describe, it, expect } from 'vitest'
import { distanceLabel, spaceScale } from './spaceScale'
import { timbre } from '../audio/useAmbience'
import { worldFrame } from '../render/worldFrame'
import { structureWeight } from '../render/galaxyDistribution'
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
    expect(timbre(0).volume).toBeGreaterThan(0)
    for (const p of [2, 3, 4, 5, 6, 7])
      expect([timbre(p).volume, timbre(p).swell]).toEqual([0, 0])
    expect(structureWeight('web', 7, false)).toBe(0)
    expect(structureWeight('web', 7, true)).toBe(1)
  })
  it('encounters the outer atmosphere, heliosphere and galaxy cluster at their respective scales', () => {
    expect(narrationAt(3.2).title).toBe('The outer air')
    expect(narrationAt(5.36).title).toBe('Beyond the solar wind')
    expect(narrationAt(5.53).title).toBe('Distant comets')
    expect(narrationAt(6.68).title).toBe('The Virgo cluster')
  })
})
