import { afterEach, describe, expect, it } from 'vitest'
import { useJourney } from './store'
const journey = useJourney.getState
afterEach(() => {
  journey().go(0, 0)
  journey().setReduced(false)
})
describe('navigation intentions', () => {
  it('reverses an in-flight trip from its current position', () => {
    journey().go(1, 10)
    expect(journey().target).toBe(1)
    journey().move(-0.4)
    expect(journey().target).toBeCloseTo(0.6)
    journey().setReduced(true)
    expect(journey().position).toBeCloseTo(0.6)
    journey().step(-1)
    expect(journey().position).toBe(0)
  })
  it('bounds accumulated input and discards invalid targets', () => {
    journey().setReduced(true)
    journey().move(-60)
    journey().go(Number.NaN)
    expect(journey().position).toBe(-5)
    journey().move(60)
    expect(journey().position).toBe(1)
  })
})
