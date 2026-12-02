import type { Sightline } from '../render/worldFrame'
import { useJourney } from '../journey/store'
import { useObservation } from '../discovery/observation'
import { spacePassage } from '../environments/spacePassages'
import { PLANETS } from '../discovery/spaceModels'

export function SkyReadout({
  clean,
  web,
  onWeb,
  sight,
  onSight,
}: {
  sight: Sightline
  onSight: (s: Sightline) => void
  clean: boolean
  web: boolean
  onWeb: () => void
}) {
  const p = useJourney((s) => s.position)
  const id = useObservation((s) => s.id)
  const body = useObservation((s) => s.value)
  if (p < 1.1) return null
  const atlas = id === 'planet-atlas'
  const choosing = Math.abs(p - 6) < 0.01
  const localStar = choosing && sight !== 'Nebula'
  const nebula = p >= 5.83 && p < 6.18 && !localStar
  const galaxies = p >= 6.89 && !web
  const final = p > 6.99
  const observed = nebula || galaxies
  const mappedWorld =
    (p > 3.08 && p < 3.9) ||
    (p > 5.084 && p < 5.29) ||
    (p > 5.56 && p < 5.83) ||
    localStar
  const credit = nebula ? 'weic2205a' : 'weic2208a'
  let label = 'Polar atmosphere'
  if (p > 2.55) label = 'Earth orbit'
  if (p > 3.55) label = 'Earth–Moon system'
  if (p > 4.5) label = 'Jovian encounter'
  const passage = spacePassage(p)
  if (passage) label = passage.region.split(' · ').at(-1)!
  if (observed) label = nebula ? 'NGC 3324' : 'Stephan’s Quintet'
  if (web && final) label = 'Filaments and voids'
  if (localStar) label = sight
  if (atlas) label = PLANETS[body - 1]?.name ?? 'Sun'
  return (
    <>
      {!clean && (
        <aside
          className={'water-readout sky-readout' + (id ? ' sky-in-study' : '')}
          aria-label="Observing frame"
        >
          <div className="water-heading">
            <span />
            {observed
              ? 'Webb infrared field'
              : atlas
                ? 'Planet atlas'
                : 'Reconstructed view'}
          </div>
          <div className="sky-target">{label}</div>
          {final && !id && (
            <button className="survey-lamp" onClick={onWeb} aria-pressed={web}>
              {web ? 'Show telescope field' : 'Reveal cosmic web'}
            </button>
          )}
          {choosing && !id && (
            <label className="sightline">
              Sightline{' '}
              <select
                aria-label="Interstellar sightline"
                value={sight}
                onChange={(e) => onSight(e.target.value as Sightline)}
              >
                {['Nebula', 'Proxima b', 'TRAPPIST-1 e'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
          {localStar && (
            <small>
              {sight === 'Proxima b'
                ? '4.24 ly · 11.2-day orbit'
                : '40 ly · 6.1-day orbit'}{' '}
              · Imagined surface
            </small>
          )}
          {atlas && <small>Local view · Journey held at Jupiter</small>}
        </aside>
      )}
      {mappedWorld && !observed && (
        <a
          className="image-credit"
          href="https://www.solarsystemscope.com/textures/"
          target="_blank"
          rel="noreferrer"
        >
          Textures · Solar System Scope · CC BY 4.0 ↗
        </a>
      )}
      {observed && (
        <a
          className="image-credit"
          href={'https://esawebb.org/images/' + credit + '/'}
          target="_blank"
          rel="noreferrer"
        >
          Webb · NASA, ESA, CSA, and STScI ↗
        </a>
      )}
    </>
  )
}
