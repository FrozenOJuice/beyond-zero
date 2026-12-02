import { environments, type Environment } from '../environments/registry'
import { useJourney } from '../journey/store'
import { sampleJourney } from '../journey/model'

export const signedMeters = (value: number) =>
  (value > 0 ? '+' : value < 0 ? '−' : '') +
  Math.abs(value).toLocaleString('en-US')
const datum = environments.find((e) => e.anchor === 0)!
const upper = environments.filter((e) => e.anchor > 0).reverse()
const lower = environments.filter((e) => e.anchor < 0).reverse()

export function JourneyMap({
  expanded = false,
  onTravel,
}: {
  expanded?: boolean
  onTravel: (value: number) => void
}) {
  const position = useJourney((s) => s.position)
  const { active: current, lower: from, upper: to } = sampleJourney(position)
  // Give each direction half of the transect, regardless of its measured extent.
  const level = (env: Environment) => {
    if (env === datum) return 50
    return env.anchor > 0
      ? (50 * upper.indexOf(env)) / upper.length
      : 50 + (50 * (lower.indexOf(env) + 1)) / lower.length
  }
  const progress =
    from === to ? 0 : (position - from.anchor) / (to.anchor - from.anchor)
  const marker = level(from) + progress * (level(to) - level(from))
  const item = (env: Environment) => (
    <button
      type="button"
      key={env.id}
      className={'map-stop ' + (env.anchor === 0 ? 'map-datum' : '')}
      style={{ top: level(env) + '%' }}
      aria-label={'Travel to ' + env.title}
      aria-current={current.id === env.id ? 'location' : undefined}
      onClick={() => onTravel(env.anchor)}
    >
      <span className="map-node" />
      <span className="map-name">{env.title}</span>
      {expanded && (
        <span className="map-meter">{signedMeters(env.meters)} m</span>
      )}
    </button>
  )
  return (
    <nav
      aria-label="Vertical journey map"
      className={'journey-map ' + (expanded ? 'map-expanded' : 'map-compact')}
    >
      {!expanded && <div className="map-label mono">Journey map</div>}
      <div className="map-scroll">
        <div
          className="map-rail"
          style={{
            minHeight:
              (expanded ? 82 : 53) *
              2 *
              Math.max(upper.length, lower.length, 1),
          }}
        >
          <span
            className="map-position"
            aria-hidden="true"
            style={{ top: marker + '%' }}
          />
          {upper.map(item)}
          {item(datum)}
          {lower.map(item)}
        </div>
      </div>
    </nav>
  )
}
