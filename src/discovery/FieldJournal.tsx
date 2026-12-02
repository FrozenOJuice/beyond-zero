import { environments, type Environment } from '../environments/registry'
import { Icon } from '../interface/Icons'
import { discoveries, type Discovery } from './catalog'
import { studyByEnvironment, studies, type StudyId } from './studies'
import { evidence } from './evidence'
import { pointLabels } from './FieldStudy'

export type JournalMode = 'places' | 'history'
const places = [
  { name: 'At the horizon', stops: environments.filter((e) => e.anchor === 0) },
  {
    name: 'Ocean descent',
    stops: environments
      .filter((e) => e.anchor < 0)
      .slice()
      .reverse(),
  },
  { name: 'Upward journey', stops: environments.filter((e) => e.anchor > 0) },
]
function NoteRow({
  entry,
  onOpen,
}: {
  entry: Discovery
  onOpen: (entry: Discovery) => void
}) {
  return (
    <button className="journal-row" onClick={() => onOpen(entry)}>
      <span>{entry.title}</span>
      <Icon name="arrow" size={15} />
    </button>
  )
}
export function FieldJournal({
  saved,
  temporary,
  mode,
  onMode,
  place,
  onPlace,
  onOpen,
  onVisit,
}: {
  saved: readonly string[]
  temporary: boolean
  mode: JournalMode
  onMode: (m: JournalMode) => void
  place: Environment
  onPlace: (id: string) => void
  onOpen: (entry: Discovery) => void
  onVisit: (env: Environment) => void
}) {
  return (
    <div className="journal-index">
      <div
        className="journal-switch"
        role="group"
        aria-label="Arrange field notes"
      >
        <button
          aria-pressed={mode === 'places'}
          onClick={() => onMode('places')}
        >
          By place
        </button>
        <button
          aria-pressed={mode === 'history'}
          onClick={() => onMode('history')}
        >
          Reading history
        </button>
      </div>
      {mode === 'places' ? (
        <>
          <div className="journal-place">
            <label htmlFor="journal-environment">Environment</label>
            <select
              id="journal-environment"
              value={place.id}
              onChange={(e) => onPlace(e.target.value)}
            >
              {places.map((group) => (
                <optgroup key={group.name} label={group.name}>
                  {group.stops.map((env) => (
                    <option key={env.id} value={env.id}>
                      {env.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div
            className="journal-landscape"
            style={{
              backgroundImage:
                'linear-gradient(0deg,#091419ed,transparent 85%), url(' +
                place.image +
                ')',
              backgroundPosition: (place.focus ?? 0.5) * 100 + '% center',
            }}
          >
            <div>
              <span className="journal-kicker">{place.region}</span>
              <h3>{place.title}</h3>
            </div>
            <button
              onClick={() => onVisit(place)}
              aria-label={'Visit ' + place.title}
            >
              Visit scene
            </button>
          </div>
          {(place.id === 'stellar' || place.id === 'cosmos') && (
            <a
              className="journal-credit"
              href={
                'https://esawebb.org/images/' +
                (place.id === 'stellar' ? 'weic2205a' : 'weic2208a') +
                '/'
              }
              target="_blank"
              rel="noreferrer"
            >
              Webb · NASA, ESA, CSA, and STScI ↗
            </a>
          )}
          {discoveries
            .filter((d) => d.environment === place.id)
            .map((entry) => (
              <NoteRow key={entry.id} entry={entry} onOpen={onOpen} />
            ))}
        </>
      ) : (
        <>
          {!discoveries.some((d) => saved.includes(d.id)) && (
            <p>
              Notes you open will appear here. Choose a place to read its field
              notes.
            </p>
          )}
          {places
            .flatMap((group) => group.stops)
            .map((env) => {
              const entries = discoveries.filter(
                (d) => d.environment === env.id && saved.includes(d.id),
              )
              return (
                entries.length > 0 && (
                  <section key={env.id} className="journal-group">
                    <h3>{env.title}</h3>
                    {entries.map((entry) => (
                      <NoteRow key={entry.id} entry={entry} onOpen={onOpen} />
                    ))}
                  </section>
                )
              )
            })}
          {temporary && (
            <small>Reading history is available for this session only.</small>
          )}
        </>
      )}
    </div>
  )
}

export function FieldNote({
  note,
  saved,
  temporary,
  onIndex,
  onVisit,
  onStudy,
  onOpen,
}: {
  note: Discovery
  saved: boolean
  temporary: boolean
  onIndex: () => void
  onVisit: (env: Environment) => void
  onStudy: (id: StudyId) => void
  onOpen: (entry: Discovery) => void
}) {
  const place = environments.find((e) => e.id === note.environment)!
  const study = studyByEnvironment[place.id]!
  const isStudy = study === note.id
  const basis = evidence[study]
  const sources = [
    note.source,
    ...(note.references ?? []),
    ...(isStudy && studies[study].source.url !== note.source.url
      ? [studies[study].source]
      : []),
  ]
  const related = discoveries.filter(
    (d) => d.environment === place.id && d.id !== note.id,
  )
  return (
    <article className="journal-leaf">
      <button className="index-return" onClick={onIndex}>
        <Icon name="book" size={15} /> Journal index
      </button>
      <div className="journal-kicker">{place.title}</div>
      <h3>{note.title}</h3>
      <h4 className="journal-kicker observed-heading">
        {isStudy
          ? 'Observed in nature'
          : note.id === 'observable-horizon'
            ? 'Scientific interpretation'
            : 'Field evidence'}
      </h4>
      <p className="leaf-intro">{isStudy ? basis.observation : note.body}</p>
      <dl className="evidence-notes">
        {isStudy && (
          <>
            <dt>Scientific model</dt>
            <dd>{basis.model}</dd>
          </>
        )}
        <dt>
          {place.id === 'stellar' || place.id === 'cosmos'
            ? 'Imagery and reconstruction'
            : 'Artistic reconstruction'}
        </dt>
        <dd>{basis.scene}</dd>
      </dl>
      <h4 className="journal-kicker">Scientific sources</h4>
      <ul className="leaf-sources">
        {sources.map((ref) => (
          <li key={ref.url}>
            <a href={ref.url} target="_blank" rel="noreferrer">
              {ref.name}
              <span aria-hidden="true">&nbsp;↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="leaf-actions">
        <button onClick={() => onStudy(study)}>{pointLabels[study]}</button>
        <button onClick={() => onVisit(place)}>Visit {place.title}</button>
      </div>
      {related.length > 0 && (
        <div className="related-notes">
          <h4 className="journal-kicker">From this place</h4>
          {related.map((entry) => (
            <NoteRow key={entry.id} entry={entry} onOpen={onOpen} />
          ))}
        </div>
      )}
      <small className="journal-receipt" role="status">
        {!saved
          ? 'Saving field note…'
          : temporary
            ? 'In this session’s reading history'
            : 'In your reading history'}
      </small>
    </article>
  )
}
