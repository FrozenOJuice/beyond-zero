import { useCallback, useEffect, useRef, useState } from 'react'
import { useJourney } from '../journey/store'
import { createSoundscape } from './soundscape'

const key = 'beyond-zero:audio'
interface Preferences {
  enabled: boolean
  spaceScore: boolean
  volume: number
}

function readPreferences(independentTracks: boolean): Preferences {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null')
    const enabled = data?.enabled === true
    // A saved score choice behind the old master mute should stay silent.
    const spaceScore =
      data?.spaceScore === true &&
      (!independentTracks || data?.independentTracks === true || enabled)
    const volume = Number.isFinite(data?.volume)
      ? Math.max(0, Math.min(100, Math.round(data.volume)))
      : 100
    return { enabled, spaceScore, volume }
  } catch {
    return { enabled: false, spaceScore: false, volume: 100 }
  }
}

export function useAmbience({ independentTracks = false } = {}) {
  const [preferences, setPreferences] = useState(() =>
    readPreferences(independentTracks),
  )
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const choice = useRef(preferences)
  const context = useRef<AudioContext | null>(null)
  const graph = useRef<ReturnType<typeof createSoundscape> | null>(null)

  const save = useCallback(
    (next: Preferences) => {
      choice.current = next
      setPreferences(next)
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ ...next, independentTracks }),
        )
      } catch {
        // Private browsing can restrict storage. The current session keeps its choice.
      }
    },
    [independentTracks],
  )
  const wantsAudio = useCallback(
    () =>
      choice.current.enabled ||
      (independentTracks && choice.current.spaceScore),
    [independentTracks],
  )
  const updateMix = useCallback(
    (position: number) => {
      const { enabled, spaceScore } = choice.current
      graph.current?.update(position, spaceScore, !independentTracks || enabled)
    },
    [independentTracks],
  )
  const release = useCallback(() => {
    const old = context.current
    context.current = null
    graph.current?.dispose()
    graph.current = null
    if (old && old.state !== 'closed') void old.close().catch(() => {})
  }, [])
  const start = useCallback(async () => {
    if (!wantsAudio() || document.hidden) return
    let active = context.current
    try {
      if (!active) {
        active = new AudioContext()
        context.current = active
        graph.current = createSoundscape(
          active,
          useJourney.getState().position,
          choice.current.spaceScore,
          {
            oceanAudio: !independentTracks || choice.current.enabled,
            volume: choice.current.volume / 100,
          },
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
      save({
        ...choice.current,
        enabled: false,
        spaceScore: !independentTracks && choice.current.spaceScore,
      })
      setFailed(true)
      setPlaying(false)
    }
  }, [independentTracks, release, save, wantsAudio])

  useEffect(() => {
    const off = useJourney.subscribe(({ position }, before) => {
      if (position !== before.position) updateMix(position)
    })
    const unlock = (event: Event) => {
      if (
        !event.isTrusted ||
        !wantsAudio() ||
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
  }, [start, release, updateMix, wantsAudio])
  function applyTracks(next: Preferences) {
    save(next)
    setFailed(false)
    if (wantsAudio()) {
      if (graph.current) updateMix(useJourney.getState().position)
      else void start()
    } else {
      release()
      setPlaying(false)
    }
  }
  function toggle() {
    applyTracks({ ...choice.current, enabled: !choice.current.enabled })
  }
  function setSpaceScore(spaceScore: boolean) {
    applyTracks({ ...choice.current, spaceScore })
  }
  function setVolume(volume: number) {
    save({ ...choice.current, volume })
    graph.current?.setVolume(volume / 100)
  }
  return {
    ...preferences,
    playing,
    failed,
    toggle,
    setSpaceScore,
    setVolume,
    cue: () => graph.current?.cue(),
  }
}
