import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { Icon } from '../interface/Icons'
import { useObservation } from './observation'
import { spaceStudies, type SpaceStudyId } from './spaceStudies'
import {
  sampleAurora,
  sampleOrbit,
  sampleMoon,
  SYNODIC_MONTH_DAYS,
  PLANETS,
  SUN_RADIUS_KM,
  EARTH_RADIUS_KM,
  sampleStar,
  sampleCosmos,
} from './spaceModels'

function Plot({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      className="sky-plot"
      viewBox="0 0 320 106"
      role="img"
      aria-label={label}
    >
      {children}
    </svg>
  )
}
function Result({ name, reading }: { name: string; reading: string }) {
  return (
    <div className="study-result">
      <span>{name}</span>
      <strong>{reading}</strong>
    </div>
  )
}
const gold = '#efd19c',
  blue = '#90bfc7',
  green = '#90caa3'
function MagneticField({ value }: { value: number }) {
  const a = sampleAurora(value / 100)
  return (
    <>
      <Plot label={'Solar wind and polar particle precipitation. ' + a.band}>
        {[24, 44, 64, 84].map((y) => (
          <path
            key={y}
            d={'M9 ' + y + 'h42m-4-3 4 3-4 3'}
            fill="none"
            stroke="#b89b76"
          />
        ))}
        <ellipse cx="169" cy="53" rx="16" ry="16" fill="#416e80" />
        {[0, 1, 2].map((i) => (
          <g key={i} fill="none" stroke={blue} opacity={0.5 + i * 0.1}>
            <path
              d={
                'M164 38C' +
                (96 - 13 * i) +
                ' ' +
                (-20 - 9 * i) +
                ' ' +
                (82 - 8 * i) +
                ' ' +
                (117 + 9 * i) +
                ' 164 68'
              }
            />
            <path
              d={
                'M174 38C' +
                (220 + 18 * i) +
                ' ' +
                (-12 - 10 * i) +
                ' ' +
                (256 + 14 * i) +
                ' 27 302 ' +
                (38 + 3 * i)
              }
            />
            <path
              d={
                'M174 68C' +
                (220 + 18 * i) +
                ' ' +
                (118 + 10 * i) +
                ' ' +
                (256 + 14 * i) +
                ' 80 302 ' +
                (69 - 3 * i)
              }
            />
          </g>
        ))}
        <path
          className="precipitation"
          d="M282 29Q221 0 174 38M281 76Q221 103 174 68"
          fill="none"
          stroke={green}
          strokeWidth="3"
          strokeDasharray={'2 ' + (12 - 7 * a.precipitation)}
        />
        <path
          d="M161 39Q169 35 177 39M161 67Q169 71 177 67"
          stroke={green}
          transform={`translate(169 0) scale(${0.65 + 0.8 * a.activity} 1) translate(-169 0)`}
          strokeWidth={1 + 3 * a.activity}
          fill="none"
        />
        <text x="6" y="101">
          Solar wind
        </text>
        <text x="202" y="101">
          Magnetotail
        </text>
      </Plot>
      <Result name="Polar precipitation" reading={a.band} />
      <p>
        Follow the dotted electron paths into the polar air. Oxygen can glow
        green after a collision. The control shows relative activity.
      </p>
    </>
  )
}
function CircularOrbit({ value }: { value: number }) {
  const o = sampleOrbit(value),
    r = 37,
    planet = (r * EARTH_RADIUS_KM) / (EARTH_RADIUS_KM + value)
  return (
    <>
      <Plot label={'Circular orbit above Earth at ' + value + ' kilometers'}>
        <circle
          cx="70"
          cy="51"
          r={r}
          fill="none"
          stroke={gold}
          strokeDasharray="3 3"
        />
        <circle cx="70" cy="51" r={planet} fill="#527686" />
        <g
          className="orbit-tracer"
          style={{ animationDuration: o.periodMinutes / 16 + 's' }}
        >
          <path d={`M70 ${51 - r}h27m-5-3 5 3-5 3`} fill="none" stroke={blue} />
          <circle cx="70" cy={51 - r} r="3" fill={gold} />
        </g>
        <text x="124" y="39">
          Circular speed
        </text>
        <text x="124" y="59" className="plot-number">
          {o.speedKmS.toFixed(2)} km/s
        </text>
        <text x="124" y="84">
          Same length scale
        </text>
      </Plot>
      <Result
        name="One revolution"
        reading={o.periodMinutes.toFixed(1) + ' min'}
      />
      <p>
        At this altitude a satellite makes about{' '}
        {(1440 / o.periodMinutes).toFixed(1)} laps per Earth day. Raise it and
        each lap takes longer.
      </p>
    </>
  )
}
function LunarGeometry({
  value,
  choose,
}: {
  value: number
  choose: (age: number) => void
}) {
  const moveMoon = (event: PointerEvent<SVGRectElement>) => {
    const matrix = event.currentTarget.getScreenCTM()
    if (!matrix) return
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    )
    const dx = (point.x - 83) / 42,
      dy = (51 - point.y) / 39
    if (Math.hypot(dx, dy) < 0.18) return
    const turn = (Math.atan2(dy, dx) / (2 * Math.PI) + 1) % 1
    choose(Math.round(turn * SYNODIC_MONTH_DAYS * 10) / 10)
  }
  const m = sampleMoon(value),
    x = 83 + 42 * Math.cos(m.angleRad),
    y = 51 - 39 * Math.sin(m.angleRad)
  const waxing = m.angleRad <= Math.PI,
    lit = 2 * m.illuminatedFraction - 1
  const limb = waxing ? 1 : 0,
    terminator = (waxing ? lit < 0 : lit > 0) ? 0 : 1
  const illuminated = `M235 16A32 32 0 0 ${limb} 235 80A${Math.max(0.001, Math.abs(lit) * 32)} 32 0 0 ${terminator} 235 16Z`
  return (
    <>
      <Plot label={'Moon orbit and Earth-facing illuminated disk, ' + m.name}>
        <ellipse cx="83" cy="51" rx="42" ry="39" fill="none" stroke="#698590" />
        <circle cx="83" cy="51" r="9" fill="#6e9baa" />
        <path d={`M83 51L${x} ${y}`} stroke="#a9c6c6" strokeDasharray="2 3" />
        <circle cx={x} cy={y} r="6" fill="#62727b" />
        <path d={`M${x} ${y - 6}a6 6 0 0 1 0 12z`} fill={gold} />
        <path
          d="M168 32h-25l4-3m-4 3 4 3m21 17h-25l4-3m-4 3 4 3"
          stroke={gold}
          fill="none"
        />
        <text x="138" y="76">
          Sunlight
        </text>
        <circle cx="235" cy="48" r="32" fill="#354951" />
        {m.illuminatedFraction > 0.001 && (
          <path d={illuminated} fill="#e6dfca" />
        )}
        <text x="196" y="100">
          Earth view
        </text>
        <rect
          className="moon-orbit-input"
          x="26"
          y="1"
          width="114"
          height="103"
          fill="transparent"
          onPointerDown={(event) => {
            if (event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            moveMoon(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              moveMoon(event)
          }}
        />
      </Plot>
      <Result
        name={m.name}
        reading={Math.round(m.illuminatedFraction * 100) + '% lit'}
      />
      <p>
        Drag the Moon around Earth or choose a phase. Sunlight enters from the
        right. The disk shows the view from Earth.
      </p>
    </>
  )
}
const metrics = ['Mean radius', 'Orbit size', 'Period'] as const
function PlanetComparison({
  value,
  choose,
}: {
  value: number
  choose: (n: number) => void
}) {
  const [metric, setMetric] = useState<(typeof metrics)[number]>('Mean radius')
  const planet = PLANETS[value - 1]
  const measure = (p: typeof planet) =>
    metric === 'Mean radius'
      ? (p?.radiusKm ?? SUN_RADIUS_KM)
      : metric === 'Period'
        ? (p?.periodYears ?? 0)
        : (p?.orbitAu ?? 0)
  const unit =
    metric === 'Mean radius' ? 'km' : metric === 'Period' ? 'yr' : 'AU'
  const comparison = planet?.name === 'Earth' ? PLANETS[4] : PLANETS[2]
  const max = Math.max(measure(planet), measure(comparison))
  return (
    <>
      <label className="probe-label" htmlFor="world">
        Visit a world
        <select
          data-first
          id="world"
          value={value}
          onChange={(e) => choose(+e.target.value)}
        >
          {['Sun', ...PLANETS.map((p) => p.name)].map((n, i) => (
            <option key={n} value={i}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <div
        className="atlas-portrait"
        aria-hidden="true"
        style={{
          backgroundImage: `radial-gradient(ellipse at 30% 23%, transparent 12%, #03070b30 55%, #03070bf5 86%),url(/media/worlds/${(planet?.name ?? 'Sun').toLowerCase()}.webp)`,
        }}
      />
      <div className="study-options" aria-label="Comparison scale">
        {metrics.map((m) => (
          <button
            key={m}
            aria-pressed={metric === m}
            onClick={() => setMetric(m)}
          >
            {m}
          </button>
        ))}
      </div>
      <div className="compare-bars">
        {[planet, comparison].map((p) => (
          <div key={p?.name ?? 'Sun'}>
            <span>{p?.name ?? 'Sun'}</span>
            <i>
              <b style={{ width: (measure(p) / max) * 100 + '%' }} />
            </i>
            <strong>
              {!p && metric !== 'Mean radius'
                ? metric === 'Period'
                  ? '—'
                  : 'origin'
                : measure(p).toLocaleString('en-US', {
                    maximumFractionDigits: 3,
                  }) +
                  ' ' +
                  unit}
            </strong>
          </div>
        ))}
      </div>
      <p>
        {planet?.phenomenon ??
          'Fusion in the solar core supplies the light that reaches every planet.'}
      </p>
      {planet?.moons.length ? (
        <Result name="Selected moons" reading={planet.moons.join(' · ')} />
      ) : null}
      <p className="study-foot">
        {planet && planet.name !== 'Earth'
          ? metric === 'Mean radius'
            ? 'Radius is ' +
              (planet.radiusKm / EARTH_RADIUS_KM).toLocaleString('en-US', {
                maximumFractionDigits: 2,
              }) +
              ' times Earth’s.'
            : metric === 'Orbit size'
              ? 'One AU is the Earth–Sun distance.'
              : 'A year here lasts ' +
                planet.periodYears.toLocaleString('en-US', {
                  maximumFractionDigits: 2,
                }) +
                ' Earth years.'
          : 'Bars share one scale.'}{' '}
        Portraits are magnified individually.
      </p>
      <a
        className="art-credit"
        href="https://www.solarsystemscope.com/textures/"
        target="_blank"
        rel="noreferrer"
      >
        Textures by Solar System Scope
      </a>{' '}
      <a
        className="art-credit"
        href="https://creativecommons.org/licenses/by/4.0/"
        target="_blank"
        rel="noreferrer"
      >
        CC BY 4.0 ↗
      </a>
    </>
  )
}
function StarTrack({ value }: { value: number }) {
  const track = sampleStar(value)
  return (
    <>
      <Plot label={track.stages.join(' to ')}>
        <path d="M32 47H281" stroke="#6d8790" strokeDasharray="2 4" />
        {track.stages.map((s, i) => {
          const x = 32 + i * 84
          const remnant = i === 3
          return (
            <g key={s}>
              <circle
                cx={x}
                cy="47"
                r={i === 2 ? 19 : i === 1 ? 12 : 8}
                fill={
                  remnant
                    ? track.fate === 'Black hole'
                      ? '#080c10'
                      : '#eff7f9'
                    : i === 2
                      ? '#ce9068'
                      : i === 1 && value > 8
                        ? '#a9ceec'
                        : '#e4c08c'
                }
                stroke={remnant ? blue : 'none'}
              />
              {i === 2 && value >= 8 && (
                <g fill="none" stroke="#c6916d" opacity=".7">
                  <circle cx={x} cy="47" r="22" />
                  <circle cx={x} cy="47" r="26" strokeDasharray="3 4" />
                </g>
              )}
              {remnant && track.fate === 'Neutron star' && (
                <path
                  d={`M${x - 6} 61l12-26m-20 20q-9-15 9-15m3 13q17 0 10-13`}
                  fill="none"
                  stroke={blue}
                />
              )}
              {remnant && track.fate === 'Black hole' && (
                <ellipse
                  cx={x}
                  cy="47"
                  rx="14"
                  ry="4"
                  stroke={gold}
                  fill="none"
                  transform={`rotate(-18 ${x} 47)`}
                />
              )}
              <text x={x} y="89" textAnchor="middle">
                {s.replace('Molecular cloud', 'Gas cloud')}
              </text>
            </g>
          )
        })}
      </Plot>
      <Result name="Example remnant" reading={track.fate} />
      <p>Starting mass in Suns · {track.note}</p>
    </>
  )
}
function LightTravel({ value }: { value: number }) {
  const c = sampleCosmos(value)
  const wave = (y: number, period: number) =>
    Array.from(
      { length: 151 },
      (_, i) =>
        (i ? 'L' : 'M') +
        (107 + i * 1.3) +
        ' ' +
        (y + 8 * Math.sin(((i * 1.3) / period) * Math.PI * 2)).toFixed(1),
    ).join(' ')
  return (
    <>
      <Plot
        label={'Wavelength stretched by a factor of ' + (1 + value).toFixed(1)}
      >
        <text x="5" y="33">
          At emission
        </text>
        <text x="5" y="77">
          Observed
        </text>
        <path d={wave(29, 12)} stroke={blue} fill="none" />
        <path d={wave(74, 12 * (1 + value))} stroke={gold} fill="none" />
      </Plot>
      <Result
        name="Lookback time"
        reading={c.lookbackGyr.toFixed(2) + ' Gyr'}
      />
      <Result
        name="Distance today"
        reading={c.comovingGly.toFixed(2) + ' Gly'}
      />
      <p>
        The wavelength now measures{' '}
        {(1 + value).toLocaleString('en-US', { maximumFractionDigits: 1 })}× its
        original length. Gyr counts billions of years in flight. Gly measures
        billions of light-years of separation today.
      </p>
    </>
  )
}
export function SpaceStudy({
  id,
  onClose,
  onSource,
  still,
}: {
  id: SpaceStudyId
  onClose: () => void
  onSource: () => void
  still: boolean
}) {
  const value = useObservation((s) => s.value),
    adjust = useObservation((s) => s.adjust),
    info = spaceStudies[id],
    panel = useRef<HTMLElement>(null)
  useEffect(() => {
    panel.current
      ?.querySelector<HTMLElement>('[data-first]')
      ?.focus({ preventScroll: true })
  }, [id])
  return (
    <section
      ref={panel}
      className={'study ocean-study space-study' + (still ? ' still' : '')}
      aria-labelledby="study-title"
    >
      <div className="study-top">
        <span className="eyebrow mono">
          <Icon name="layers" size={15} />
          Field study
        </span>
        <button
          className="round-button"
          aria-label="Close study"
          onClick={onClose}
        >
          <Icon name="close" size={15} />
        </button>
      </div>
      <h2 id="study-title">{info.title}</h2>
      {id === 'polar-light' ? (
        <MagneticField value={value} />
      ) : id === 'orbital-motion' ? (
        <CircularOrbit value={value} />
      ) : id === 'lunar-phases' ? (
        <LunarGeometry value={value} choose={adjust} />
      ) : id === 'planet-atlas' ? (
        <PlanetComparison value={value} choose={adjust} />
      ) : id === 'stellar-lives' ? (
        <StarTrack value={value} />
      ) : (
        <LightTravel value={value} />
      )}
      {id !== 'planet-atlas' && (
        <>
          <label className="probe-label" htmlFor="space-control">
            {info.label}
            <strong>
              {value.toLocaleString('en-US', { maximumFractionDigits: 1 })}{' '}
              {info.unit}
            </strong>
          </label>
          <input
            data-first
            className="probe"
            id="space-control"
            type="range"
            min={info.min}
            max={info.max}
            step={info.step}
            value={value}
            onChange={(e) => adjust(e.target.valueAsNumber)}
          />
        </>
      )}
      {id === 'orbital-motion' && (
        <div
          className="phase-presets"
          role="group"
          aria-label="Representative orbits"
        >
          {(
            [
              ['ISS', 420],
              ['GPS navigation', 20200],
              ['GOES weather', 35786],
            ] as const
          ).map(([name, h]) => (
            <button
              key={name}
              aria-pressed={value === h}
              onClick={() => adjust(h)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      {id === 'lunar-phases' && (
        <div
          className="phase-presets"
          role="group"
          aria-label="Principal lunar phases"
        >
          {['New', 'First quarter', 'Full', 'Last quarter'].map((name, i) => (
            <button
              key={name}
              aria-pressed={
                sampleMoon(value).name ===
                ['New Moon', 'First quarter', 'Full Moon', 'Last quarter'][i]
              }
              onClick={() => adjust((SYNODIC_MONTH_DAYS * i) / 4)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <button className="study-source" onClick={onSource}>
        <Icon name="book" size={14} />
        Journal &amp; source
      </button>
    </section>
  )
}
