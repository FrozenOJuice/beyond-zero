import { useJourney } from '../journey/store'
import { sampleJourney, lowerBound, upperBound } from '../journey/model'
import { environments } from '../environments/registry'
import { narrationAt } from '../environments/narration'
import { Icon } from './Icons'
const formatter = new Intl.NumberFormat('en-US')
const formatted = (n: number) => formatter.format(Math.abs(n))
function profilePoint(position: number) {
  const meters = sampleJourney(position).meters
  const reference =
    meters < 0 ? environments[0]! : environments[environments.length - 1]!
  return {
    x: 2 + (198 * (position - lowerBound)) / (upperBound - lowerBound),
    y: 20 - ((meters < 0 ? 15 : 18) * meters) / Math.abs(reference.meters),
  }
}
const profilePath = Array.from({ length: 101 }, (_, i) => {
  const { x, y } = profilePoint(
    lowerBound + ((upperBound - lowerBound) * i) / 100,
  )
  return (i === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2)
}).join(' ')
export function Ruler() {
  const meters = useJourney((s) => sampleJourney(s.position).meters)
  const span = meters < 0 ? 5 : Math.abs(meters) >= 1000 ? 1000 : 100
  return (
    <div className="ruler" aria-hidden="true">
      <span className="ruler-caption">METERS</span>
      <div className="ruler-ticks">
        {Array.from({ length: 33 }, (_, i) => {
          const val = meters + ((16 - i) * span) / 8
          return (
            <i
              key={i}
              className={
                i === 16
                  ? 'zero'
                  : i % 8 === 0
                    ? 'major'
                    : i % 4 === 0
                      ? 'medium'
                      : ''
              }
            >
              {i % 8 === 0 && (
                <b>
                  {val > 0 ? '+' : val < 0 ? '−' : ''}
                  {formatted(val)}
                  {i === 16 ? ' M' : ''}
                </b>
              )}
            </i>
          )
        })}
      </div>
    </div>
  )
}
export function Instruments({ atlas }: { atlas: () => void }) {
  const position = useJourney((s) => s.position)
  const target = useJourney((s) => s.target)
  const step = useJourney((s) => s.step)
  const { meters } = sampleJourney(position)
  const marker = profilePoint(position)
  return (
    <section className="instruments" aria-label="Journey instruments">
      <div className="altitude">
        <div className="mono small-label">
          <span className="datum-dot" />
          Elevation
        </div>
        <div className="reading">
          <output aria-label="Elevation" aria-live="off">
            {meters < 0 ? '−' : meters > 0 ? '+' : ''}
            {formatted(meters)}
          </output>
          <span>m</span>
          <small>
            {meters === 0 ? 'Sea level' : meters < 0 ? 'Depth' : 'Altitude'}
          </small>
        </div>
      </div>
      <div className="movement">
        <div className="mono small-label">Navigate</div>
        <div className="travel-buttons">
          <button
            onClick={() => step(1)}
            disabled={target >= environments[environments.length - 1]!.anchor}
          >
            <Icon name="up" size={15} />
            Ascend
          </button>
          <button
            onClick={() => step(-1)}
            disabled={target <= environments[0]!.anchor}
          >
            <Icon name="down" size={15} />
            Descend
          </button>
        </div>
      </div>
      <button
        className="profile"
        onClick={atlas}
        aria-label="Open journey profile"
      >
        <span className="mono small-label">
          Journey profile <Icon name="arrow" size={13} />
        </span>
        <svg viewBox="0 0 202 38" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern
              id="grid"
              width="12"
              height="9"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M12 0H0V9"
                fill="none"
                stroke="#688080"
                strokeWidth=".45"
              />
            </pattern>
          </defs>
          <rect width="202" height="38" fill="url(#grid)" />
          <path d="M0 20H202" stroke="#708080" strokeDasharray="2 4" />
          <path
            d={profilePath}
            fill="none"
            stroke="#91aaa9"
            strokeWidth="1.4"
          />
          <path
            d={'M' + marker.x + ' 0v38'}
            stroke="#dfb380"
            strokeDasharray="2 3"
          />
          <circle cx={marker.x} cy={marker.y} r="3.2" fill="#ebbb83" />
        </svg>
      </button>
      <span className="sr-only" role="status">
        {narrationAt(position).title}
      </span>
    </section>
  )
}
