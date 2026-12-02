import { useEffect, useRef } from 'react'
import { isSpaceStudy } from './spaceStudies'
import { isOceanStudy } from './OceanStudy'
import { Icon } from '../interface/Icons'
import { useJourney } from '../journey/store'
import {
  studies,
  sampleWind,
  sampleAir,
  sampleLight,
  cloudDeck,
  type StudyId,
} from './studies'
import { useObservation } from './observation'

export const pointLabels: Record<StudyId, string> = {
  'polar-light': 'Trace the aurora',
  'orbital-motion': 'Set an orbit',
  'lunar-phases': 'Turn the Moon',
  'planet-atlas': 'Explore the worlds',
  'stellar-lives': 'Follow a star',
  'ancient-light': 'Read the light',
  'night-migration': 'Track the migration',
  'living-light': 'Observe living light',
  'whale-fall': 'Revisit the whale fall',
  'trench-pressure': 'Sound the trench',
  'wind-and-swell': 'Trace the swell',
  'weather-layer': 'Sample the clouds',
  'fading-light': 'Follow the light',
}
const symbols = {
  'polar-light': 'spectrum',
  'orbital-motion': 'map',
  'lunar-phases': 'layers',
  'planet-atlas': 'map',
  'stellar-lives': 'layers',
  'ancient-light': 'spectrum',
  'night-migration': 'wave',
  'living-light': 'spectrum',
  'whale-fall': 'layers',
  'trench-pressure': 'map',
  'wind-and-swell': 'wave',
  'weather-layer': 'layers',
  'fading-light': 'spectrum',
} as const

export function ObservationPoint({
  id,
  onClick,
}: {
  id: StudyId
  onClick: () => void
}) {
  return (
    <button
      className={'point point-' + id}
      aria-label={pointLabels[id]}
      onClick={onClick}
    >
      <span className="point-ring">
        <Icon name={symbols[id]} size={16} />
      </span>
      <span className="point-name">{pointLabels[id]}</span>
    </button>
  )
}

function WaveTrace({ wind, still }: { wind: number; still: boolean }) {
  const swell = useRef<SVGPathElement>(null),
    sea = useRef<SVGPathElement>(null)
  const phase = useRef(0)
  useEffect(() => {
    let raf = 0,
      previous = 0
    const render = (now: number) => {
      if (now - previous > 40 || !previous) {
        if (previous && !still)
          phase.current += Math.min(now - previous, 100) / 1000
        previous = now
        const t = still ? 0 : phase.current
        const strength = sampleWind(wind).chopStrength
        const lower: string[] = [],
          upper: string[] = []
        for (let x = 0; x <= 320; x += 2) {
          const long = 24 + 11 * Math.sin(x * 0.033 - (t * 2 * Math.PI) / 10)
          const short =
            strength *
            (3.4 * Math.sin(0.28 * x - 3.7 * t) +
              1.9 * Math.sin(0.47 * x - 5.2 * t))
          const prefix = x ? 'L' : 'M'
          lower.push(prefix + x + ' ' + long.toFixed(2))
          upper.push(prefix + x + ' ' + (long + short).toFixed(2))
        }
        swell.current?.setAttribute('d', lower.join(''))
        sea.current?.setAttribute('d', upper.join(''))
      }
      if (!still) raf = requestAnimationFrame(render)
    }
    render(performance.now())
    return () => cancelAnimationFrame(raf)
  }, [wind, still])
  return (
    <div className="wave-figure">
      <svg
        viewBox="0 0 320 48"
        role="img"
        aria-label="Long swell with shorter local wind waves superimposed"
      >
        <path ref={sea} stroke="var(--gold)" fill="none" strokeWidth="2" />
        <path
          ref={swell}
          stroke="#ecf0e8"
          fill="none"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
      </svg>
      <div className="figure-legend">
        <span>─ Wind sea + swell</span>
        <span>┄ 10 s swell</span>
      </div>
    </div>
  )
}
function Sounding({ height }: { height: number }) {
  const air = sampleAir(height)
  return (
    <div className="sounding">
      <div
        className="sounding-bar"
        role="img"
        aria-label={'Probe ' + air.layer.toLowerCase()}
      >
        <span
          style={{
            left: cloudDeck.baseMeters / 30 + '%',
            width: (cloudDeck.topMeters - cloudDeck.baseMeters) / 30 + '%',
          }}
        />
        <i style={{ left: height / 30 + '%' }} />
      </div>
      <div className="air-values">
        <span>
          <small>Temperature</small>
          {air.temperatureC.toFixed(1)} °C
        </span>
        <span>
          <small>Pressure</small>
          {Math.round(air.pressureHpa)} hPa
        </span>
        <span>
          <small>Air density</small>
          {air.densityKgM3.toFixed(2)} kg/m³
        </span>
      </div>
      <p className="air-interpretation">
        {air.layer} · One cubic meter holds{' '}
        {Math.round((100 * air.densityKgM3) / sampleAir(0).densityKgM3)}% of its
        sea-level air mass.
      </p>
    </div>
  )
}
function Spectrum({ depth }: { depth: number }) {
  return (
    <div className="spectrum">
      {sampleLight(depth).bands.map((b) => (
        <div
          key={b.name}
          className={'spectral-band band-' + b.name.toLowerCase()}
        >
          <span>
            {b.name} <small>{b.wavelengthNm} nm</small>
          </span>
          <i>
            <b style={{ width: 100 * b.transmission + '%' }} />
          </i>
          <strong>{Math.round(100 * b.transmission)}%</strong>
        </div>
      ))}
    </div>
  )
}
const instructions: Partial<Record<StudyId, string>> = {
  'wind-and-swell': 'Turn the local wind down. Which crests keep arriving?',
  'weather-layer':
    'Lift the probe through the cloud deck to sample a cubic meter of air.',
  'fading-light':
    'Lower three equally bright colors through pure water. Compare the filtered half of the lens with the reef beside it.',
}
export function FieldStudy({
  id,
  still,
  onClose,
  onSource,
}: {
  id: StudyId
  still: boolean
  onClose: () => void
  onSource: () => void
}) {
  const value = useObservation((s) => s.value),
    adjust = useObservation((s) => s.adjust)
  const model = studies[id]
  const reduced = useJourney((s) => s.reduced)
  const slider = useRef<HTMLInputElement>(null)
  useEffect(() => {
    slider.current?.focus({ preventScroll: true })
  }, [id])
  return (
    <section className="study" aria-labelledby="study-title">
      <div className="study-top">
        <span className="eyebrow mono">
          <Icon name={symbols[id]} size={15} />
          Field study
        </span>
        <button
          aria-label="Close study"
          className="round-button"
          onClick={onClose}
        >
          <Icon name="close" size={15} />
        </button>
      </div>
      <h2 id="study-title">{model.title}</h2>
      <p>{instructions[id]}</p>
      {id === 'wind-and-swell' ? (
        <WaveTrace wind={value} still={reduced || still} />
      ) : id === 'weather-layer' ? (
        <Sounding height={value} />
      ) : (
        <Spectrum depth={value} />
      )}
      <label className="probe-label" htmlFor="probe">
        {model.label}
        <strong>
          {value.toLocaleString('en-US')} {model.unit}
        </strong>
      </label>
      <input
        ref={slider}
        id="probe"
        className="probe"
        type="range"
        min={model.min}
        max={model.max}
        step={model.step}
        value={value}
        aria-valuetext={value + ' ' + model.unit}
        onChange={(e) => adjust(e.currentTarget.valueAsNumber)}
      />
      <button className="study-source" onClick={onSource}>
        <Icon name="book" size={14} />
        Journal &amp; source
      </button>
    </section>
  )
}

export function ProbeProjection({ id }: { id: StudyId }) {
  const value = useObservation((s) => s.value)
  const adjust = useObservation((s) => s.adjust)
  if (id === 'wind-and-swell' || isSpaceStudy(id) || isOceanStudy(id))
    return null
  if (id === 'fading-light')
    return (
      <div aria-hidden="true" className="optical-probe">
        <span>Reference · {value} m path</span>
      </div>
    )
  const air = sampleAir(value)
  return (
    <div className="sky-probe">
      <input
        className="sky-sampler"
        type="range"
        aria-label="Sample the cloud column"
        aria-orientation="vertical"
        aria-valuetext={value + ' meters'}
        min="0"
        max="3000"
        step="50"
        value={value}
        onChange={(e) => adjust(e.target.valueAsNumber)}
      />
      <div className="sky-deck">
        <span>Cloud deck</span>
      </div>
      {value < 2850 && <span className="sky-top">3,000 m</span>}
      {value > 150 && <span className="sky-base">Sea level</span>}
      <div className="probe-pin" style={{ bottom: value / 30 + '%' }}>
        <b />
        {air.altitudeMeters.toLocaleString('en-US')} m
      </div>
    </div>
  )
}
