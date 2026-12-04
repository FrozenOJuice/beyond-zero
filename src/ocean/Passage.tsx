import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Icon, Emblem } from '../interface/Icons'
import { Panel } from '../interface/Panel'
import { useAmbience } from '../audio/useAmbience'
import { useJourney } from '../journey/store'
import { advance, clamp, createFlight, heightAt } from './motion'
import './passage.css'
const World = lazy(() => import('./World'))
class Boundary extends Component<
  { children: ReactNode; failed: () => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.failed()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export default function Passage() {
  const [f] = useState(createFlight),
    area = useRef<HTMLDivElement>(null),
    [height, setHeight] = useState(1.5)
  const [settings, setSettings] = useState(false),
    [clear, setClear] = useState(false),
    [still, setStill] = useState(false),
    [lost, setLost] = useState(false),
    [probe, setProbe] = useState(false)
  const viewToggle = useRef<HTMLButtonElement>(null),
    restore = useRef<HTMLButtonElement>(null)
  const hadClear = useRef(false)
  useEffect(() => {
    if (clear) restore.current?.focus()
    else if (hadClear.current) viewToggle.current?.focus()
    hadClear.current = clear
  }, [clear])
  const failed = useCallback(() => setLost(true), []),
    sound = useAmbience()
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const move = useCallback(
    (delta: number) => {
      if (f.reduced) {
        f.q = clamp(f.q + delta * 0.19, -13, 10)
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
    f.paused = settings
    f.held = 0
    if (settings || reduced) {
      f.impulse = 0
      f.velocity = 0
    }
  }, [settings, reduced, f])
  useEffect(() => {
    const el = area.current!
    let raf = 0,
      last = performance.now(),
      meter = 0
    const frame = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000)
      last = now
      advance(f, dt)
      const h = heightAt(f.q)
      if (now - meter > 80) {
        setHeight(h)
        const z = Math.min(0, h) * 0.49
        const x = 0.18 * Math.sin(f.time * 0.19) + Math.min(0, h) * 0.065
        const surface =
          0.32 * Math.sin(x * 0.31 + z * 0.14 + f.time * 0.89) +
          0.17 * Math.sin(-x * 0.22 + z * 0.48 - f.time * 0.94) +
          0.085 * Math.sin(x * 0.68 - z * 0.41 + f.time * 1.37)
        const clearance = h + 0.065 * Math.sin(f.time * 0.85) - surface
        useJourney.setState({
          position: clamp(clearance / (clearance < 0 ? 1.4 : 400), -1, 1),
        })
        meter = now
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    let drag: { x: number; y: number; id: number; look: boolean } | null = null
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
      }
    }
    const pointer = (e: PointerEvent) => {
      if (f.paused) return
      if (drag?.id === e.pointerId) {
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y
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
        Object.assign(f, {
          q: 0,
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
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', pointer)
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
      el.removeEventListener('lostpointercapture', release)
      el.removeEventListener('pointerleave', neutral)
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [f, move])
  const place =
    height < -0.3
      ? 'Sunlit reef'
      : height > 55
        ? 'Lower atmosphere'
        : 'Open water'
  return (
    <main className="passage">
      <div
        ref={area}
        className="water-world"
        aria-label="Ocean and atmosphere"
        style={{
          backgroundImage:
            'url(/media/' +
            ((still || lost) && height < 0
              ? 'reef'
              : (still || lost) && height > 55
                ? 'atmosphere'
                : 'surface') +
            '.webp)',
        }}
      >
        {!still && !lost && (
          <Boundary failed={failed}>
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
            <button aria-label="Settings" onClick={() => setSettings(true)}>
              <Icon name="adjust" />
            </button>
            <button
              ref={viewToggle}
              aria-label="Hide interface"
              onClick={() => setClear(true)}
            >
              <Icon name="view" />
            </button>
          </div>
          <div className="water-reading">
            <span className="water-zone">{place}</span>
            <button
              className="meter"
              aria-label="Toggle depth instrument"
              aria-expanded={probe}
              onClick={() => setProbe(!probe)}
            >
              <i />
              {height >= 0 ? '+' : '−'}
              {Math.abs(height).toFixed(Math.abs(height) < 10 ? 1 : 0)} m
            </button>
            {probe && <small>Elevation relative to mean sea level</small>}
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
          aria-label="Restore interface"
          onClick={() => setClear(false)}
        >
          <Icon name="view" />
        </button>
      )}
      {settings && (
        <Panel title="Settings" onClose={() => setSettings(false)}>
          <p>
            Use the arrow keys to travel and turn. On a touchscreen, swipe up or
            down on the left to travel, or drag on the right to look around.
            Home returns to the surface.
          </p>
          <label className="setting">
            Ocean sound
            <input
              type="checkbox"
              checked={sound.enabled}
              onChange={sound.toggle}
            />
          </label>
          <label className="setting">
            Reduced motion
            <input
              type="checkbox"
              checked={reduced}
              onChange={() => setReduced(!reduced)}
            />
          </label>
          <label className="setting">
            Still imagery
            <input
              type="checkbox"
              checked={still || lost}
              onChange={() => {
                setStill(!still && !lost)
                setLost(false)
              }}
            />
          </label>
          {sound.failed && <p>Audio is unavailable in this browser.</p>}
        </Panel>
      )}
    </main>
  )
}
