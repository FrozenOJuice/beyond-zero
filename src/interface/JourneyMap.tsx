import { useEffect, useRef } from 'react'
import { environments } from '../environments/registry'
import { useJourney } from '../journey/store'
import { sampleJourney } from '../journey/model'

import { distanceLabel } from '../journey/spaceScale'
const stops = [...environments].reverse()
const marks = new Map(
  stops.map((e) => [e.id, distanceLabel(e.anchor, e.meters)]),
)

export function JourneyMap({ onTravel }: { onTravel: (p: number) => void }) {
  const position = useJourney((s) => s.position)
  const { active, lower, upper } = sampleJourney(position)
  const activeIndex = stops.indexOf(active)
  const scroll = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (scroll.current)
      scroll.current.scrollTop =
        28 + 47 * activeIndex - scroll.current.clientHeight / 2
  }, [activeIndex])
  const rank =
    stops.indexOf(upper) +
    (upper === lower
      ? 0
      : (upper.anchor - position) / (upper.anchor - lower.anchor))
  return (
    <nav aria-label="Vertical journey map" className="journey-map map-expanded">
      <div ref={scroll} className="map-scroll">
        <div
          className="map-rail"
          style={{ minHeight: 47 * (stops.length - 1) }}
        >
          <span
            className="map-position"
            aria-hidden="true"
            style={{ top: (rank * 100) / (stops.length - 1) + '%' }}
          />
          {stops.map((env, i) => (
            <div
              key={env.id}
              className="map-row"
              style={{ top: (i * 100) / (stops.length - 1) + '%' }}
            >
              <button
                type="button"
                className={'map-stop ' + (env.anchor === 0 ? 'map-datum' : '')}
                aria-describedby={'distance-' + env.id}
                aria-label={'Travel to ' + env.title}
                aria-current={active === env ? 'location' : undefined}
                onClick={() => onTravel(env.anchor)}
              >
                <span className="map-node" />
                <span className="map-name">{env.title}</span>
              </button>
              <span className="map-meter" id={'distance-' + env.id}>
                {marks.get(env.id)!.value} {marks.get(env.id)!.unit}
                {env.anchor > 1 && (
                  <small>{marks.get(env.id)!.reference}</small>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </nav>
  )
}
