import { useJourney } from '../journey/store'
import { sampleJourney, upperBound, lowerBound } from '../journey/model'
import { distanceLabel } from '../journey/spaceScale'
import { Icon } from './Icons'
export function Instruments({
  sightDistance,
  onMap,
  onSettings,
  lowPower,
  onTravel,
}: {
  sightDistance?: number
  onMap: () => void
  onSettings: () => void
  lowPower: boolean
  onTravel: () => void
}) {
  const position = useJourney((s) => s.position)
  const reading =
    sightDistance !== undefined
      ? { value: String(sightDistance), unit: 'ly', reference: 'From Sun' }
      : distanceLabel(
          position,
          position > 1 ? 0 : sampleJourney(position).meters,
        )
  const target = useJourney((s) => s.target)
  const step = useJourney((s) => s.step)
  const reduced = useJourney((s) => s.reduced)
  return (
    <section className="instruments" aria-label="Journey instruments">
      <div className="altitude">
        <Icon name="horizon" size={22} />
        <div>
          <span className="instrument-caption">{reading.reference}</span>
          <div className="reading">
            <output aria-label="Elevation" aria-live="off">
              {reading.value}
            </output>
            <span>{reading.unit}</span>
          </div>
        </div>
      </div>
      <div className="travel-buttons">
        <button
          aria-label="Ascend"
          disabled={target >= upperBound}
          onClick={() => {
            onTravel()
            step(1)
          }}
        >
          <Icon name="up" size={16} />
          <span>Ascend</span>
        </button>
        <button
          aria-label="Descend"
          disabled={target <= lowerBound}
          onClick={() => {
            onTravel()
            step(-1)
          }}
        >
          <Icon name="down" size={16} />
          <span>Descend</span>
        </button>
      </div>
      <div className="toolbar-tools">
        <button onClick={onMap} aria-label="Open journey map">
          <Icon name="map" />
          <span>Journey map</span>
        </button>
        <button
          onClick={onSettings}
          aria-label={
            reduced
              ? 'Reduced motion'
              : lowPower
                ? 'Low power'
                : 'Adaptive quality'
          }
          title="Experience settings"
        >
          <Icon name="adjust" />
        </button>
      </div>
    </section>
  )
}
