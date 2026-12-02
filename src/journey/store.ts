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
  reduced:
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  go(destination, duration) {
    if (!Number.isFinite(destination)) return
    const target = clampTravel(destination)
    const lower = Math.min(target, get().position)
    const adjacent = Math.abs(target - get().position) <= 1.01
    // Let the survey lamp round the escarpment and the galactic survey pull back
    // before settling. Direct jumps retain their shorter navigation timing.
    let pace = lower >= 4 ? 5.8 : 2.25
    if (adjacent && lower <= -4.5) pace = 4.8
    else if (adjacent && lower <= -2.5) pace = 3.35
    else if (adjacent && lower >= 5.95) pace = 7.2
    else if (adjacent && lower >= 1 && lower < 4) pace = 3.25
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
