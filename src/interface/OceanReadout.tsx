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
      {!study && (
        <>
          <div className="water-heading">
            <span />
            Water column · model
          </div>
          <div className="water-values">
            <span title="Estimated temperature">
              {conditions.temperatureC.toFixed(1)} °C
            </span>
            <span title="Estimated absolute pressure">
              {conditions.absolutePressureMPa.toFixed(1)} MPa abs.
            </span>
            <span>{conditions.lightLabel}</span>
          </div>
          <small>
            {depth >= 4000
              ? 'Survey light · illustrative reconstruction'
              : 'Illustrative reconstruction'}
          </small>
        </>
      )}
      {midnight && (
        <button className="survey-lamp" onClick={onLamp} aria-pressed={lamp}>
          <Icon name="view" size={15} />
          Observation light <b>{lamp ? 'on' : 'off'}</b>
        </button>
      )}
    </aside>
  )
}
