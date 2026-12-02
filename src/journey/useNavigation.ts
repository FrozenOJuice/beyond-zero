import { useEffect, type RefObject } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import gsap from 'gsap'
import { useJourney } from './store'
gsap.registerPlugin(ScrollTrigger)

export function useNavigation(
  view: RefObject<HTMLElement | null>,
  paused: boolean,
) {
  useEffect(() => {
    const change = () => useJourney.getState().setReduced(media.matches)
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    change()
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (paused || !view.current) return
    const input = ScrollTrigger.observe({
      target: view.current,
      type: 'wheel,touch',
      preventDefault: true,
      lockAxis: true,
      allowClicks: true,
      ignoreCheck: (event) =>
        (event instanceof WheelEvent && event.ctrlKey) ||
        (event.target instanceof Element &&
          !event.target.closest('.restore-view') &&
          !!event.target.closest('button, a, input, select, summary, dialog')),
      onChangeY: (observer) => {
        // A downward wheel descends. Dragging the scene downward ascends.
        const distance =
          -observer.deltaY * (observer.isDragging ? -0.003 : 0.0015)
        useJourney.getState().move(distance)
      },
    })
    const keys = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (event.target instanceof HTMLElement &&
          event.target.matches('input,select,textarea,[contenteditable=true]'))
      )
        return
      const journey = useJourney.getState()
      if (event.key === 'ArrowUp' || event.key === 'PageUp') journey.step(1)
      else if (event.key === 'ArrowDown' || event.key === 'PageDown')
        journey.step(-1)
      else if (event.key === 'Home') journey.go(0)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', keys)
    return () => {
      input.kill()
      window.removeEventListener('keydown', keys)
    }
  }, [paused, view])
}
