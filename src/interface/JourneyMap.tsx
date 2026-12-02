import { useEffect, useRef } from 'react'
import { environments } from '../environments/registry'
import { useJourney } from '../journey/store'
import { sampleJourney } from '../journey/model'

import { distanceLabel } from '../journey/spaceScale'
const stops = [...environments].reverse()
const marks = new Map(
  stops.map((e) => [e.id, distanceLabel(e.anchor, e.meters)]),
)

export function JourneyMap({
  expanded = false,
  onTravel,
  onExpand,
}: {
  expanded?: boolean
  onTravel: (p: number) => void
  onExpand?: () => void
}) {
  const position = useJourney((s) => s.position)
  const { active, lower, upper } = sampleJourney(position)
  const activeIndex = stops.indexOf(active)
  const scroll = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (expanded && scroll.current)
      scroll.current.scrollTop =
        28 + 47 * activeIndex - scroll.current.clientHeight / 2
  }, [expanded, activeIndex])
  // Keep the sea-level origin centered on arrival. The compact window follows
  // the observer; the expanded transect exposes every implemented station.
  const start = expanded
    ? 0
    : Math.max(0, Math.min(stops.length - 3, activeIndex - 1))
  const visible = expanded ? stops : stops.slice(start, start + 3)
  const rank =
    stops.indexOf(upper) +
    (upper === lower
      ? 0
      : (upper.anchor - position) / (upper.anchor - lower.anchor))
  return (
    <nav
      aria-label="Vertical journey map"
      className={'journey-map ' + (expanded ? 'map-expanded' : 'map-compact')}
    >
      {!expanded && (
        <button
          className="map-label mono"
          onClick={onExpand}
          aria-label="See every destination"
        >
          Journey map <span aria-hidden="true">↗</span>
        </button>
      )}
      <div ref={scroll} className="map-scroll">
        <div
          className="map-rail"
          style={{ minHeight: 47 * (visible.length - 1) }}
        >
          <span
            className="map-position"
            aria-hidden="true"
            style={{ top: ((rank - start) * 100) / (visible.length - 1) + '%' }}
          />
          {visible.map((env, i) => (
            <button
              type="button"
              key={env.id}
              className={'map-stop ' + (env.anchor === 0 ? 'map-datum' : '')}
              style={{ top: (i * 100) / (visible.length - 1) + '%' }}
              aria-label={'Travel to ' + env.title}
              aria-current={active === env ? 'location' : undefined}
              onClick={() => onTravel(env.anchor)}
            >
              <span className="map-node" />
              <span className="map-name">{env.title}</span>
              {expanded && (
                <span className="map-meter">
                  {marks.get(env.id)!.value} {marks.get(env.id)!.unit}
                  {env.anchor > 1 && (
                    <small>{marks.get(env.id)!.reference}</small>
                  )}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </nav>
  )
}
