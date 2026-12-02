import { create } from 'zustand'
import gsap from 'gsap'
import { clampTravel, nextAnchor } from './model'

interface JourneyState {
  position: number
  target: number
  reduced: boolean
  go: (destination: number, duration?: number) => void
  step: (direction: 1 | -1) => void
  move: (distance: number) => void
  setReduced: (value: boolean) => void
}
// Navigation follows elapsed time even when a slow compositor drops frames.
gsap.ticker.lagSmoothing(0)
let transition: gsap.core.Tween | undefined
export const useJourney = create<JourneyState>((set, get) => ({
  position: 0,
  target: 0,
  reduced: false,
  go(destination, duration) {
    if (!Number.isFinite(destination)) return
    const target = clampTravel(destination)
    const longPassage = Math.min(target, get().position) >= 4
    const pace = longPassage ? 5.8 : 2.25
    duration ??= pace * Math.max(1, Math.abs(target - get().position) ** 0.74)
    transition?.kill()
    if (get().reduced || duration === 0) {
      set({ position: target, target })
      return
    }
    set({ target })
    const cursor = { position: get().position }
    transition = gsap.to(cursor, {
      position: target,
      duration,
      ease: duration > 1 ? 'sine.inOut' : 'power2.out',
      onUpdate: () => set({ position: cursor.position }),
    })
  },
  step(direction) {
    get().go(nextAnchor(get().target, direction))
  },
  move(distance) {
    get().go(get().target + distance, 0.42)
  },
  setReduced(value) {
    set({ reduced: value })
    if (value) get().go(get().target, 0)
  },
}))
