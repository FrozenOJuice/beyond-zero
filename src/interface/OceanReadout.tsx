import { useJourney } from '../journey/store'
import { sampleJourney } from '../journey/model'
import { sampleOcean } from '../discovery/oceanModels'
import { Icon } from './Icons'

export function OceanReadout({
  lamp,
  onLamp,
  study,
}: {
  lamp: boolean
  onLamp: () => void
  study: boolean
}) {
  const depth = useJourney((s) => -sampleJourney(s.position).meters)
  if (depth < 200) return null
  const conditions = sampleOcean(depth)
  const midnight = depth >= 1000 && depth < 4000
  return (
    <aside
      className={'water-readout' + (study ? ' sampling' : '')}
      aria-label="Modeled ocean conditions"
    >
      {midnight && (
        <button
          className="survey-lamp midnight-lamp"
          onClick={onLamp}
          title="Illuminate the animal with a survey lamp"
          aria-pressed={lamp}
        >
          <Icon name="lamp" size={18} />
          Observation light <b>{lamp ? 'on' : 'off'}</b>
        </button>
      )}
      {!study && (
        <details className="water-conditions">
          <summary className="water-heading">
            <span />
            Water conditions
          </summary>
          <div className="water-values">
            <span>Water {conditions.temperatureC.toFixed(1)} °C</span>
            <span>
              Pressure {conditions.absolutePressureMPa.toFixed(1)} MPa abs.
            </span>
            <span>{conditions.lightLabel}</span>
          </div>
          <small>
            {depth >= 4000
              ? 'Survey light · illustrative reconstruction'
              : 'Illustrative reconstruction'}
          </small>
        </details>
      )}
    </aside>
  )
}
