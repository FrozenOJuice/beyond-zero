import { useCallback, useEffect, useRef, useState } from 'react'
import { useJourney } from '../journey/store'
import { createSoundscape } from './soundscape'

const key = 'beyond-zero:audio'
interface Preferences {
  enabled: boolean
  spaceScore: boolean
}

function readPreferences(): Preferences {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null')
    return {
      enabled: data?.enabled === true,
      spaceScore: data?.spaceScore === true,
    }
  } catch {
    return { enabled: false, spaceScore: false }
  }
}

export function useAmbience() {
  const [preferences, setPreferences] = useState(readPreferences)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const choice = useRef(preferences)
  const context = useRef<AudioContext | null>(null)
  const graph = useRef<ReturnType<typeof createSoundscape> | null>(null)

  const save = useCallback((next: Preferences) => {
    choice.current = next
    setPreferences(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Private browsing can restrict storage. The current session keeps its choice.
    }
  }, [])
  const release = useCallback(() => {
    const old = context.current
    context.current = null
    graph.current?.dispose()
    graph.current = null
    if (old && old.state !== 'closed') void old.close().catch(() => {})
  }, [])
  const start = useCallback(async () => {
    if (!choice.current.enabled || document.hidden) return
    let active = context.current
    try {
      if (!active) {
        active = new AudioContext()
        context.current = active
        graph.current = createSoundscape(
          active,
          useJourney.getState().position,
          choice.current.spaceScore,
        )
      }
      await active.resume()
      if (context.current === active) {
        setPlaying(active.state === 'running')
        setFailed(false)
      }
    } catch {
      if (context.current !== active) return
      release()
      save({ ...choice.current, enabled: false })
      setFailed(true)
      setPlaying(false)
    }
  }, [release, save])

  useEffect(() => {
    const off = useJourney.subscribe(({ position }, before) => {
      if (position !== before.position)
        graph.current?.update(position, choice.current.spaceScore)
    })
    const unlock = (event: Event) => {
      if (
        !event.isTrusted ||
        !choice.current.enabled ||
        context.current?.state === 'running'
      )
        return
      if (
        event.target instanceof Element &&
        event.target.closest('.sound-button')
      )
        return
      void start()
    }
    const visibility = () => {
      const active = context.current
      if (!active) return
      if (document.hidden) {
        void active.suspend().catch(() => {})
        setPlaying(false)
      } else void start()
    }
    window.addEventListener('pointerup', unlock, true)
    window.addEventListener('keydown', unlock, true)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      off()
      window.removeEventListener('pointerup', unlock, true)
      window.removeEventListener('keydown', unlock, true)
      document.removeEventListener('visibilitychange', visibility)
      release()
    }
  }, [start, release])
  function toggle() {
    const enabled = !choice.current.enabled
    save({ ...choice.current, enabled })
    setFailed(false)
    if (enabled) void start()
    else {
      release()
      setPlaying(false)
    }
  }
  function setSpaceScore(spaceScore: boolean) {
    save({ ...choice.current, spaceScore })
    graph.current?.update(useJourney.getState().position, spaceScore)
  }
  return {
    ...preferences,
    playing,
    failed,
    toggle,
    setSpaceScore,
    cue: () => graph.current?.cue(),
  }
}
