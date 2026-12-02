import { useEffect, useRef, useState } from 'react'
import { Icon } from '../interface/Icons'
import { useObservation } from './observation'
import { studies } from './studies'
import {
  sampleMigration,
  sampleOcean,
  compareEverest,
  bioluminescenceModes,
  whaleFallStages,
  EVEREST_HEIGHT_METERS,
  CHALLENGER_DEPTH_METERS,
} from './oceanModels'

export type OceanStudyId =
  'night-migration' | 'living-light' | 'whale-fall' | 'trench-pressure'
export const isOceanStudy = (id: string): id is OceanStudyId =>
  ['night-migration', 'living-light', 'whale-fall', 'trench-pressure'].includes(
    id,
  )
const number = (value: number) => Math.round(value).toLocaleString('en-US')
const timeLabel = (v: number) =>
  String(Math.floor(v) % 24).padStart(2, '0') + ':' + (v % 1 ? '30' : '00')

function MigrationTrace({ hour }: { hour: number }) {
  const y = (h: number) => 12 + (sampleMigration(h).depthMeters / 600) * 52
  const path = Array.from(
    { length: 97 },
    (_, i) => (i ? 'L' : 'M') + i * 2.5 + ' ' + y(i / 4),
  ).join(' ')
  return (
    <div className="migration-plot">
      <svg
        viewBox="0 0 285 80"
        role="img"
        aria-label={
          'Illustrative cohort depth ' +
          number(sampleMigration(hour).depthMeters) +
          ' meters'
        }
      >
        <path d="M0 12H240M0 64H240" stroke="#abbfc652" strokeDasharray="3 5" />
        <path d={path} stroke="#eabf89" strokeWidth="2" fill="none" />
        <text x="246" y="17">
          0 m
        </text>
        <text x="246" y="68">
          600 m
        </text>
        <path d={'M' + hour * 10 + ' 5V72'} stroke="#aabfc2" />
        <circle cx={hour * 10} cy={y(hour)} r="4" fill="#ffe1a6" />
      </svg>
      <div className="plot-ends">
        <span>Midnight</span>
        <span>Noon</span>
        <span>Midnight</span>
      </div>
    </div>
  )
}

function SignalDrawing({ mode }: { mode: number }) {
  // Comparative field sketches isolate the position and motion of the emitted light.
  return (
    <svg
      viewBox="0 0 320 145"
      className="signal-sketch"
      role="img"
      aria-label={
        [
          'A lure glows in front of an anglerfish’s mouth',
          'A yellow light ring surrounds the octopus mouth',
          'A green decoy separates from a retreating worm',
        ][mode]
      }
    >
      <g
        stroke="#65828b"
        strokeWidth="1.3"
        fill="#182c34"
        strokeLinejoin="round"
      >
        {mode === 0 ? (
          <g>
            <path d="M114 83Q113 62 132 52Q146 34 171 40Q194 27 213 53Q223 72 241 65L254 47Q268 71 252 96L235 84Q212 85 202 96Q153 120 122 96L103 79L133 84L109 69Z" />
            <path d="M145 49Q115 1 91 31Q80 44 77 56" fill="none" />
            <circle cx="137" cy="63" r="4" />
            <path
              d="M112 73l5 9 2-6 4 8 3-4M152 75q8 10 22 9l-13 10zM179 44q19 4 25 18M244 78l12-14m-11 17 10-4"
              fill="none"
            />
            <circle
              className="signal-glow"
              cx="77"
              cy="58"
              r="4"
              fill="#b9eeef"
              stroke="#b9eeef"
            />
            <path
              className="prey"
              d="M33 64q9-6 16-1l-7 3-10-1-5 3 1-7z"
              fill="#99b6b7"
            />
          </g>
        ) : mode === 1 ? (
          <g>
            <path d="M139 65Q124 30 148 22Q170 15 183 45Q193 62 176 74Q167 83 146 74Z" />
            <path d="M146 69Q125 63 115 82Q107 97 78 89Q98 105 118 92Q137 76 146 79Q128 87 122 108Q114 123 94 125Q120 130 135 108Q147 88 154 84Q143 110 147 128Q156 105 166 87Q170 112 185 118Q180 101 178 85Q198 100 213 91Q192 88 180 74Z" />
            <ellipse
              className="signal-glow"
              cx="157"
              cy="77"
              rx="12"
              ry="5"
              fill="none"
              stroke="#efcd70"
              strokeWidth="3"
            />
            <circle cx="173" cy="61" r="3" />
          </g>
        ) : (
          <g>
            <g className="worm-swim">
              <path d="M152 84Q179 68 210 53Q229 44 238 48Q229 60 213 65Q181 78 154 91Z" />
              {Array.from({ length: 15 }, (_, i) => (
                <path
                  key={i}
                  d={
                    'M' +
                    (161 + i * 4.3) +
                    ' ' +
                    (83 - i * 2.08) +
                    'q-4 -7 -9 -7m9 10q4 6 10 5'
                  }
                  fill="none"
                />
              ))}
            </g>
            <g className="decoy">
              <circle
                className="signal-glow"
                cx="143"
                cy="88"
                r="5"
                fill="#9decb3"
                stroke="#bdf7c8"
              />
            </g>
          </g>
        )}
      </g>
    </svg>
  )
}
function TrenchSection({
  depth,
  compare,
}: {
  depth: number
  compare: boolean
}) {
  const top = 12,
    bottom = 172,
    height = bottom - top
  const force =
    3 +
    (21 * sampleOcean(depth).absolutePressureMPa) /
      sampleOcean(CHALLENGER_DEPTH_METERS).absolutePressureMPa
  const probe = top + (height * depth) / CHALLENGER_DEPTH_METERS
  const summit =
    bottom - (height * EVEREST_HEIGHT_METERS) / CHALLENGER_DEPTH_METERS
  return (
    <svg
      className="trench-section"
      viewBox="0 0 315 192"
      role="img"
      aria-label={
        'Vertical scale, probe at ' +
        number(depth) +
        ' meters' +
        (compare ? ', Everest summit 2,086 meters below the surface' : '')
      }
    >
      <path d="M12 12H302M12 172H302" stroke="#bbd1d2" strokeDasharray="3 4" />
      <path
        d="M12 37L31 60 48 74 67 84 77 105 101 131 129 151 148 168 171 172 192 169 209 145 238 134 257 105 287 96 302 87V179H12Z"
        fill="#3b515780"
        stroke="#748487"
      />
      {compare && (
        <g>
          <path
            d={
              'M67 172L92 149 107 126 123 120 143 89 151 86 171 ' +
              summit +
              ' 180 76 199 94 211 121 240 152 258 172Z'
            }
            stroke="#dbb782"
            fill="#9a794839"
          />
          <text x="182" y={summit - 4}>
            Everest
          </text>
        </g>
      )}
      <path d={'M12 ' + probe + 'H302'} stroke="#a1d4d7" />
      <g
        transform={'translate(54 ' + probe + ')'}
        fill="none"
        stroke="#f0c995"
        strokeWidth="1.7"
      >
        <path
          d={
            'M' +
            (-8 - force) +
            ' 0H-8l-3-2.5m3 2.5-3 2.5M' +
            (8 + force) +
            ' 0H8l3-2.5m-3 2.5 3 2.5'
          }
        />
        <circle r="3" fill="#d8ece9" />
      </g>
      <text x="12" y="10">
        Sea level
      </text>
      <text x="201" y="189">
        10,935 m floor
      </text>
    </svg>
  )
}

export function OceanStudy({
  id,
  onClose,
  onSource,
  still,
}: {
  id: OceanStudyId
  onClose: () => void
  onSource: () => void
  still: boolean
}) {
  const value = useObservation((s) => s.value),
    adjust = useObservation((s) => s.adjust)
  const [compare, setCompare] = useState(true)
  const [showSignal, setShowSignal] = useState(false)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    panel.current
      ?.querySelector<HTMLElement>('[data-first]')
      ?.focus({ preventScroll: true })
  }, [id])
  const migration = sampleMigration(value),
    mode = bioluminescenceModes[value] ?? bioluminescenceModes[0],
    stage = whaleFallStages[value] ?? whaleFallStages[0]
  const pressure = sampleOcean(value)
  return (
    <section
      ref={panel}
      className={'study ocean-study study-' + id + (still ? ' still' : '')}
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
      <h2 id="study-title">{studies[id].title}</h2>
      {id === 'night-migration' && (
        <>
          <p>
            Move through a day. At dusk the tracked school rises out of the
            camera’s depth.
          </p>
          <MigrationTrace hour={value} />
          <label className="probe-label" htmlFor="migration-hour">
            Local solar time<strong>{timeLabel(value)}</strong>
          </label>
          <input
            data-first
            id="migration-hour"
            className="probe"
            type="range"
            min="0"
            max="24"
            step=".5"
            value={value}
            aria-valuetext={timeLabel(value)}
            onChange={(e) => adjust(e.currentTarget.valueAsNumber)}
          />
          <div className="study-result">
            {migration.phase}
            <strong>{number(migration.depthMeters)} m</strong>
          </div>
        </>
      )}
      {id === 'living-light' && (
        <>
          <div
            className="study-options"
            role="group"
            aria-label="Bioluminescence function"
          >
            {bioluminescenceModes.map((m, i) => (
              <button
                key={m.label}
                data-first={i === 0 ? true : undefined}
                aria-pressed={value === i}
                onClick={() => {
                  adjust(i)
                  setShowSignal(false)
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div
            className={'specimen' + (showSignal ? ' signaled' : ' quiet')}
            key={value + '-' + showSignal}
          >
            <SignalDrawing mode={value} />
            <div className="specimen-caption">
              {mode.organism} <span>Comparative sketch</span>
            </div>
          </div>
          <p>{mode.description}</p>
          <button
            className="repeat-signal"
            aria-pressed={showSignal}
            onClick={() => setShowSignal((s) => !s)}
          >
            {showSignal ? 'Show resting state' : mode.action}{' '}
            <span aria-hidden="true">↻</span>
          </button>
        </>
      )}
      {id === 'whale-fall' && (
        <>
          <p>Revisit the same fall as its food supply changes.</p>
          <div
            className="succession-options"
            role="group"
            aria-label="Whale-fall succession"
          >
            {whaleFallStages.map((s, i) => (
              <button
                key={s.label}
                data-first={i === 0 ? true : undefined}
                aria-pressed={i === value}
                onClick={() => adjust(i)}
              >
                <i />
                {s.time}
              </button>
            ))}
          </div>
          <div className="study-result">
            {stage.label}
            <strong>{stage.resource}</strong>
          </div>
          <p>{stage.description}</p>
        </>
      )}
      {id === 'trench-pressure' && (
        <>
          <TrenchSection depth={value} compare={compare} />
          <label className="probe-label" htmlFor="pressure-depth">
            Probe depth<strong>{number(value)} m</strong>
          </label>
          <input
            data-first
            id="pressure-depth"
            className="probe"
            type="range"
            min="0"
            max={CHALLENGER_DEPTH_METERS}
            step="1"
            value={value}
            onChange={(e) => adjust(e.currentTarget.valueAsNumber)}
          />
          <div className="study-result">
            Absolute pressure
            <strong>{pressure.absolutePressureMPa.toFixed(1)} MPa</strong>
          </div>
          <p>
            About {number(pressure.absolutePressureAtm)} times the air pressure
            at sea level.
          </p>
          <label className="compare-everest">
            <input
              type="checkbox"
              checked={compare}
              onChange={(e) => setCompare(e.target.checked)}
            />
            Compare with Everest
          </label>
          {compare && (
            <p>
              Everest stands 8,849 m above sea level. On this scale its summit
              would still lie{' '}
              {number(
                compareEverest(CHALLENGER_DEPTH_METERS).summitClearanceMeters,
              )}{' '}
              m underwater.
            </p>
          )}
        </>
      )}
      <button className="study-source" onClick={onSource}>
        <Icon name="book" size={14} /> Journal &amp; source
      </button>
    </section>
  )
}
