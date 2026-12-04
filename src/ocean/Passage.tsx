import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Icon, Emblem } from '../interface/Icons'
import { Panel } from '../interface/Panel'
import { silentAirPosition } from '../audio/mix'
import { useAmbience } from '../audio/useAmbience'
import { useJourney } from '../journey/store'
import {
  advance,
  clamp,
  travelTo,
  reefLift,
  createFlight,
  flyToArea,
  heightAt,
} from './motion'
import { ease, lowestTravel } from './transect'
import { PassageAreaList, PassageMap } from './PassageMap'
import { readPassage } from './passageStops'
import { sampleOcean } from '../discovery/oceanModels'
import { chart } from '../sky/route'
import { StillStructure } from '../render/StillStructure'
import { studies, type StudyId } from '../discovery/studies'
import { useObservation } from '../discovery/observation'
import DepthStudy from './DepthStudy'
import { PassageJournal } from './PassageJournal'
import { GraphicsModuleError, lazyGraphics } from './graphicsModule'
import './passage.css'
const World = lazyGraphics(() => import('./World'))
const retryParameter = 'graphics-retry'

function initialFlight() {
  const flight = createFlight()
  const position = Number(
    new URL(location.href).searchParams.get(retryParameter),
  )
  if (Number.isFinite(position) && position !== 0) travelTo(flight, position)
  return flight
}

function listeningPosition(q: number, clearance: number) {
  if (q >= 32) return chart(q)
  // Hold the silent mix between the end of the cloud ambience and Earth orbit.
  if (q >= 14.5)
    return silentAirPosition + (3 - silentAirPosition) * ease(27, 32, q)
  if (q < -10) return -1 - (4 * (-q - 10)) / (-lowestTravel - 10)
  const waterline = clamp(clearance / (clearance < 0 ? 1.4 : 400), -1, 1)
  return waterline + (silentAirPosition - 1) * clamp((q - 9.5) / 5, 0, 1)
}

class Boundary extends Component<
  { children: ReactNode; failed: (error: unknown) => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    this.props.failed(error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export default function Passage() {
  const [f] = useState(initialFlight),
    area = useRef<HTMLDivElement>(null),
    [readingQ, setReadingQ] = useState(f.q)
  const {
    height,
    place,
    plate,
    study: available,
    distance,
    reference,
    aboveClouds,
  } = readPassage(readingQ)
  const [settings, setSettings] = useState(false),
    [areasOpen, setAreasOpen] = useState(false),
    [journalOpen, setJournalOpen] = useState(false),
    [clear, setClear] = useState(false),
    [restoreVisible, setRestoreVisible] = useState(false),
    [lost, setLost] = useState<false | 'context' | 'module'>(false),
    [probe, setProbe] = useState(false)
  const viewToggle = useRef<HTMLButtonElement>(null),
    meter = useRef<HTMLButtonElement>(null),
    restore = useRef<HTMLButtonElement>(null),
    restoreTimer = useRef<number | undefined>(undefined)
  const study = useObservation((state) => state.id)
  const fallStage = useObservation((state) =>
    state.id === 'whale-fall' ? state.value : 2,
  )
  const studyTrigger = useRef<HTMLButtonElement>(null)
  const nextStudy = useRef<{ id: StudyId; q: number } | null>(null)
  const [lamp, setLamp] = useState(true)
  const jump = (target: number, studyId?: StudyId) => {
    if (study) useObservation.getState().close()
    nextStudy.current = studyId ? { id: studyId, q: target } : null
    flyToArea(f, target)
    setReadingQ(f.q)
    setAreasOpen(false)
    setJournalOpen(false)
    if (studyId) setProbe(true)
    requestAnimationFrame(() => meter.current?.focus({ preventScroll: true }))
  }
  const closeStudy = useCallback(() => {
    useObservation.getState().close()
    requestAnimationFrame(() => studyTrigger.current?.focus())
  }, [])
  const hadClear = useRef(false)
  const revealRestore = useCallback(() => {
    setRestoreVisible(true)
    window.clearTimeout(restoreTimer.current)
    restoreTimer.current = window.setTimeout(
      () => setRestoreVisible(false),
      2200,
    )
  }, [])
  useEffect(() => {
    if (clear) {
      area.current?.focus({ preventScroll: true })
      revealRestore()
    } else if (hadClear.current) viewToggle.current?.focus()
    hadClear.current = clear
    return () => window.clearTimeout(restoreTimer.current)
  }, [clear, revealRestore])
  const failed = useCallback(() => setLost('context'), []),
    sound = useAmbience({ independentTracks: true })
  useEffect(() => {
    const url = new URL(location.href)
    if (url.searchParams.has(retryParameter)) {
      url.searchParams.delete(retryParameter)
      history.replaceState(history.state, '', url)
    }
  }, [])
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const move = useCallback(
    (delta: number) => {
      if (f.paused || delta === 0) return
      nextStudy.current = null
      f.areaFlight = null
      if (f.reduced) {
        f.returning = delta < 0 ? 1 : 0
        travelTo(f, f.q + delta * 0.19 * (delta > 0 ? reefLift(f.q) : 1))
        f.velocity = 0
      } else f.impulse = clamp(f.impulse + delta, -12, 12)
    },
    [f],
  )
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)'),
      change = () => setReduced(m.matches)
    m.addEventListener('change', change)
    return () => m.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    f.reduced = reduced
    f.paused = settings || areasOpen || journalOpen || !!study
    f.observing = !!study && !settings && !areasOpen && !journalOpen
    f.surveyLight = lamp
    f.held = 0
    if (f.paused || reduced) {
      f.impulse = 0
      f.velocity = 0
    }
  }, [settings, areasOpen, journalOpen, study, lamp, reduced, f])
  useEffect(() => {
    const el = area.current!
    let raf = 0,
      last = performance.now(),
      meter = 0
    const frame = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000)
      last = now
      advance(f, dt)
      const target = nextStudy.current
      if (!f.paused && !f.areaFlight && target && f.q === target.q) {
        nextStudy.current = null
        useObservation.getState().open(target.id)
      }
      const h = heightAt(Math.min(12.12, f.q))
      if (now - meter > 80) {
        setReadingQ(f.q)
        const z = Math.min(0, h) * 0.49
        const x = 0.18 * Math.sin(f.time * 0.19) + Math.min(0, h) * 0.065
        const surface =
          0.32 * Math.sin(x * 0.31 + z * 0.14 + f.time * 0.89) +
          0.17 * Math.sin(-x * 0.22 + z * 0.48 - f.time * 0.94) +
          0.085 * Math.sin(x * 0.68 - z * 0.41 + f.time * 1.37)
        const clearance = h + 0.065 * Math.sin(f.time * 0.85) - surface
        useJourney.setState({ position: listeningPosition(f.q, clearance) })
        meter = now
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    let drag: {
      x: number
      y: number
      id: number
      look: boolean
      distance: number
    } | null = null
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      if (!f.paused)
        move(
          -e.deltaY *
            (e.deltaMode === 1 ? 0.13 : e.deltaMode === 2 ? 4 : 0.011),
        )
    }
    const down = (e: PointerEvent) => {
      if (f.paused) return
      el.setPointerCapture(e.pointerId)
      drag = {
        x: e.clientX,
        y: e.clientY,
        id: e.pointerId,
        look: e.pointerType !== 'touch' || e.clientX > innerWidth * 0.55,
        distance: 0,
      }
      f.looking = drag.look
    }
    const pointer = (e: PointerEvent) => {
      if (f.paused) return
      if (drag?.id === e.pointerId) {
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y
        drag.distance += Math.hypot(dx, dy)
        f.yaw -= dx * 0.004
        if (!drag.look) move(-dy * 0.024)
        else f.pitch = clamp(f.pitch + dy * 0.004, -Math.PI / 2, Math.PI / 2)
        drag.x = e.clientX
        drag.y = e.clientY
      } else if (e.pointerType === 'mouse' && !f.reduced) {
        f.glanceX = (e.clientX / innerWidth - 0.5) * 0.2
        f.glanceY = (0.5 - e.clientY / innerHeight) * 0.15
      }
    }
    const release = () => {
      drag = null
      f.looking = false
    }
    const tap = (e: PointerEvent) => {
      if (
        hadClear.current &&
        e.pointerType === 'touch' &&
        drag?.id === e.pointerId &&
        drag.distance <= 8
      )
        revealRestore()
    }
    const neutral = () => {
      f.glanceX = 0
      f.glanceY = 0
    }
    const key = (e: KeyboardEvent) => {
      if (f.paused || e.altKey || e.metaKey || e.ctrlKey) return
      if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        const sign = e.key === 'ArrowUp' ? 1 : -1
        if (f.reduced) move(sign)
        else {
          f.held = sign
          if (!e.repeat) move(sign * 0.9)
        }
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        f.yaw += e.key === 'ArrowLeft' ? -0.12 : 0.12
      }
      if (e.key === 'Home') {
        e.preventDefault()
        nextStudy.current = null
        Object.assign(f, {
          q: 0,
          areaFlight: null,
          velocity: 0,
          held: 0,
          impulse: 0,
          pitch: 0,
          yaw: 0,
        })
      }
      if (e.key === 'Escape') setClear(false)
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') f.held = 0
    }
    const blur = () => {
      f.held = 0
      drag = null
      f.looking = false
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', pointer)
    el.addEventListener('pointerup', tap)
    el.addEventListener('lostpointercapture', release)
    el.addEventListener('pointerleave', neutral)
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', pointer)
      el.removeEventListener('pointerup', tap)
      el.removeEventListener('lostpointercapture', release)
      el.removeEventListener('pointerleave', neutral)
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [f, move, revealRestore])
  const water = probe && height < -15 ? sampleOcean(-height) : null
  return (
    <main
      className="passage"
      data-reduced={reduced}
      data-study={!!study}
      onPointerMove={
        clear
          ? (event) => {
              if (event.pointerType === 'mouse' && event.buttons === 0)
                revealRestore()
            }
          : undefined
      }
    >
      <div
        ref={area}
        className="water-world"
        role={clear ? 'region' : undefined}
        tabIndex={clear ? -1 : undefined}
        aria-label={clear ? 'Ocean, atmosphere and space' : undefined}
        aria-description={
          clear
            ? 'Move the pointer, tap, or press Tab to reveal the restore button. Escape restores the interface.'
            : undefined
        }
        onKeyDown={(event) => {
          if (
            clear &&
            event.key === 'Tab' &&
            !event.shiftKey &&
            !event.altKey &&
            !event.ctrlKey &&
            !event.metaKey
          ) {
            event.preventDefault()
            revealRestore()
            restore.current?.focus({ preventScroll: true })
          }
        }}
        style={{
          backgroundImage:
            'url(/media/' +
            (lost
              ? plate === 'abyss' && fallStage < 2
                ? ['abyss-early', 'abyss-enrichment'][fallStage]
                : plate
              : 'surface') +
            '.webp)',
        }}
      >
        {lost && readingQ >= 94 && (
          <StillStructure
            kind={readingQ < 98 ? 'disk' : readingQ < 105 ? 'cluster' : 'web'}
            weight={1}
          />
        )}
        {!lost && (
          <Boundary
            failed={(error) =>
              setLost(
                error instanceof GraphicsModuleError ? 'module' : 'context',
              )
            }
          >
            <Suspense fallback={null}>
              <World flight={f} failed={failed} />
            </Suspense>
          </Boundary>
        )}
      </div>
      {!clear ? (
        <>
          <div className="water-brand">
            <Emblem />
            Beyond Zero
          </div>
          <div className="water-tools">
            <button
              aria-label="Field journal"
              aria-haspopup="dialog"
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true })
                if (study) useObservation.getState().close()
                setJournalOpen(true)
              }}
            >
              <Icon name="book" />
            </button>
            <button
              aria-label="Settings"
              aria-haspopup="dialog"
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true })
                setSettings(true)
              }}
            >
              <Icon name="adjust" />
            </button>
            <button
              ref={viewToggle}
              aria-label="Hide interface"
              onClick={() => {
                if (study) useObservation.getState().close()
                nextStudy.current = null
                setClear(true)
              }}
            >
              <Icon name="view" />
            </button>
          </div>
          <div className="water-reading">
            {probe && !study && (
              <div className="water-probe">
                <small>
                  {aboveClouds
                    ? reference + ' · Compressed illustrative route'
                    : 'Elevation relative to mean sea level'}
                </small>
                {water && (
                  <small>
                    {water.absolutePressureMPa.toFixed(1)} MPa absolute ·{' '}
                    {water.temperatureC.toFixed(1)} °C modeled
                  </small>
                )}
                {height <= -145 && (
                  <label>
                    <input
                      type="checkbox"
                      checked={lamp}
                      onChange={(e) => setLamp(e.target.checked)}
                    />{' '}
                    Survey light
                  </label>
                )}
                {available && (
                  <button
                    ref={studyTrigger}
                    onClick={() => {
                      useObservation.getState().open(available)
                      if (available === 'trench-pressure')
                        useObservation.getState().adjust(Math.round(-height))
                    }}
                  >
                    {studies[available].title} ↗
                  </button>
                )}
                {place === 'Challenger Deep' && (
                  <small>Surveyed floor · 10,935 ±6 m</small>
                )}
              </div>
            )}
            <PassageMap
              q={readingQ}
              place={place}
              onJump={jump}
              onOpen={() => {
                if (study) useObservation.getState().close()
                setAreasOpen(true)
              }}
            >
              <span className="water-zone" role="status">
                {place}
              </span>
              <button
                ref={meter}
                className="meter"
                aria-label={
                  (aboveClouds
                    ? 'Toggle distance instrument: '
                    : 'Toggle depth instrument: ') + distance
                }
                aria-expanded={probe}
                aria-description={reference}
                onClick={() => setProbe(!probe)}
              >
                {distance}
                <Icon name="info" size={13} />
              </button>
            </PassageMap>
          </div>
          <div className="water-hint">
            <Icon name="mouse" size={14} />
            <span>
              Scroll to travel <b>·</b> Drag to look
            </span>
          </div>
          <div className="water-thrust">
            {([1, -1] as const).map((n) => (
              <button
                key={n}
                aria-label={n === 1 ? 'Ascend' : 'Descend'}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  f.held = n
                }}
                onLostPointerCapture={() => {
                  f.held = 0
                }}
                onClick={() => move(3 * n)}
              >
                <Icon name={n === 1 ? 'up' : 'down'} />
              </button>
            ))}
          </div>
        </>
      ) : (
        <button
          className="water-restore"
          ref={restore}
          data-revealed={restoreVisible}
          aria-label="Restore interface"
          onClick={() => setClear(false)}
        >
          <Icon name="view" />
        </button>
      )}
      {study && !clear && (
        <DepthStudy id={study} close={closeStudy} still={reduced || !!lost} />
      )}
      {journalOpen && (
        <PassageJournal
          current={available}
          close={() => setJournalOpen(false)}
          visit={jump}
        />
      )}
      {areasOpen && (
        <Panel title="Journey areas" onClose={() => setAreasOpen(false)}>
          <PassageAreaList place={place} onJump={jump} />
        </Panel>
      )}
      {settings && (
        <Panel title="Settings" onClose={() => setSettings(false)}>
          <p>
            Use the arrow keys to travel and turn. On a touchscreen, swipe up or
            down on the left to travel, or drag on the right to look around.
            Home returns to the surface.
          </p>
          <label className="setting">
            Ocean audio
            <input
              type="checkbox"
              checked={sound.enabled}
              onChange={sound.toggle}
            />
          </label>
          <label className="setting">
            Space audio
            <input
              type="checkbox"
              checked={sound.spaceScore}
              onChange={(event) => sound.setSpaceScore(event.target.checked)}
            />
          </label>
          <div className="setting">
            <label htmlFor="passage-volume">Volume</label>
            <div className="water-volume">
              <input
                id="passage-volume"
                type="range"
                min={0}
                max={100}
                value={sound.volume}
                aria-valuetext={sound.volume + '%'}
                onChange={(event) =>
                  sound.setVolume(event.target.valueAsNumber)
                }
              />
              <span aria-hidden="true">{sound.volume}%</span>
            </div>
          </div>
          <label className="setting">
            Reduced motion
            <input
              type="checkbox"
              checked={reduced}
              onChange={() => setReduced(!reduced)}
            />
          </label>
          {lost && (
            <button
              className="list-button"
              onClick={() => {
                if (lost === 'module') {
                  const url = new URL(location.href)
                  url.searchParams.set(retryParameter, String(f.q))
                  location.replace(url)
                  return
                }
                setLost(false)
                setSettings(false)
              }}
            >
              Retry live graphics
            </button>
          )}
          {sound.failed && <p>Audio is unavailable in this browser.</p>}
        </Panel>
      )}
    </main>
  )
}
