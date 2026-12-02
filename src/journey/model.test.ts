import { describe, it, expect } from 'vitest'
import { sampleJourney, clampTravel, nextAnchor } from './model'
import { environments } from '../environments/registry'
import { discoveries } from '../discovery/catalog'
describe('journey mapping', () => {
  it.each(environments)('matches the physical anchor at $id', (env) => {
    const sample = sampleJourney(env.anchor)
    expect(sample.meters).toBe(env.meters)
    expect(sample.lower).toBe(env)
    expect(sample.upper).toBe(env)
  })
  it('compresses both branches with finer resolution near sea level', () => {
    expect(sampleJourney(0.5).meters).toBeLessThan(1500)
    expect(sampleJourney(-0.5).meters).toBeGreaterThan(-500)
    expect(sampleJourney(-0.5).meters).toBeLessThan(0)
  })
  it('is monotonic and retraces identical measured positions', () => {
    const points = Array.from({ length: 201 }, (_, i) => (i - 100) / 100)
    const forward = points.map((p) => sampleJourney(p).meters)
    expect(forward).toEqual([...forward].sort((a, b) => a - b))
    expect(
      points
        .reverse()
        .map((p) => sampleJourney(p).meters)
        .reverse(),
    ).toEqual(forward)
  })
  it('clamps travel and steps to the nearest anchor in either direction', () => {
    expect([clampTravel(-9), clampTravel(12)]).toEqual([-1, 1])
    expect([nextAnchor(-0.1, 1), nextAnchor(0.4, -1)]).toEqual([0, 0])
    expect([nextAnchor(-1, -1), nextAnchor(1, 1)]).toEqual([-1, 1])
  })
  it('keeps stable content ids and ordered reference points', () => {
    expect(new Set(environments.map((e) => e.id)).size).toBe(
      environments.length,
    )
    expect(new Set(discoveries.map((e) => e.id)).size).toBe(discoveries.length)
    environments.slice(1).forEach((e, i) => {
      expect(e.anchor).toBeGreaterThan(environments[i]!.anchor)
      expect(e.meters).toBeGreaterThan(environments[i]!.meters)
    })
    for (const d of discoveries) {
      expect(environments.some((e) => e.id === d.environment)).toBe(true)
      expect(new URL(d.source.url).protocol).toBe('https:')
    }
  })
})
