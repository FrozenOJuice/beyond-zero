import { useEffect, useRef, useState } from 'react'
import { useJourney } from './journey/store'
import { narrationAt } from './environments/narration'
import { useNavigation } from './journey/useNavigation'
import { Backdrop } from './render/Backdrop'
import { environments } from './environments/registry'
import { discoveries, type Discovery } from './discovery/catalog'
import { readJournal, recordDiscovery } from './discovery/journal'
import { useAmbience } from './audio/useAmbience'
import { Emblem, Icon } from './interface/Icons'
import { Instruments } from './interface/Instruments'
import { JourneyMap } from './interface/JourneyMap'
import {
  FieldStudy,
  ProbeProjection,
  ObservationPoint,
  pointLabels,
} from './discovery/FieldStudy'
import { studyByEnvironment, studies, type StudyId } from './discovery/studies'
import { useObservation } from './discovery/observation'
import { OceanStudy, isOceanStudy } from './discovery/OceanStudy'
import type { Sightline } from './render/worldFrame'
import { SpaceStudy } from './discovery/SpaceStudy'
import { isSpaceStudy } from './discovery/spaceStudies'
import { SkyReadout } from './interface/SkyReadout'
import { OceanReadout } from './interface/OceanReadout'
import { Panel } from './interface/Panel'
type PanelName = 'journal' | 'note' | 'atlas' | 'settings' | null

export default function App() {
  const view = useRef<HTMLElement>(null)
  const active = useJourney((s) => narrationAt(s.position))

  const reduced = useJourney((s) => s.reduced)
  const go = useJourney((s) => s.go)

  const [panel, setPanel] = useState<PanelName>(null)
  const [note, setNote] = useState<Discovery>()
  const [saved, setSaved] = useState<string[]>([])
  const [temporary, setTemporary] = useState(false)
  const [lowPower, setLowPower] = useState(false)
  const [sight, setSight] = useState<Sightline>('Nebula')
  const inStellarView = useJourney((s) => Math.abs(s.position - 6) < 0.01)
  const alternate = inStellarView && sight !== 'Nebula'
  const title = alternate ? sight : active.title
  const description = alternate
    ? sight === 'Proxima b'
      ? 'A red dwarf lights this imagined rocky world. A slight wobble in the star’s motion revealed the planet.'
      : 'This rocky world crosses a cool red star every six days. Astronomers study the starlight during those transits for traces of an atmosphere.'
    : active.description
  const [cosmicWeb, setCosmicWeb] = useState(false)
  const [lamp, setLamp] = useState(false)
  const [clean, setClean] = useState(false)
  const [faded, setFaded] = useState(false)
  const [keepTitles, setKeepTitles] = useState(false)
  const [pinned, setPinned] = useState(false)
  const viewingButton = useRef<HTMLButtonElement>(null)
  const restoreButton = useRef<HTMLButtonElement>(null)
  const study = useObservation((s) => s.id)
  const settled = useJourney((s) => Math.abs(s.position - s.target) < 0.00001)
  const atAnchor = useJourney((s) =>
    environments.some((e) => Math.abs(e.anchor - s.position) < 0.003),
  )
  const hideIntroduction = faded && !pinned && !keepTitles && !reduced
  const heading = useRef<HTMLHeadingElement>(null)
  const currentStudy = studyByEnvironment[active.id]
  const [full, setFull] = useState(false)
  const [fullMessage, setFullMessage] = useState('')
  const ambience = useAmbience()
  const silentSky = useJourney((s) => s.position >= 1.8)
  const localNotes = discoveries.filter(
    (item) => item.environment === active.id,
  )

  const noteStudy =
    note && note.id in studies ? studies[note.id as StudyId] : null
  const relatedNotes = discoveries.filter(
    (item) => item.environment === note?.environment && item.id !== note.id,
  )
  useNavigation(view, !!panel || !!study)
  useEffect(() => {
    setFaded(false)
    setPinned(false)
  }, [title])
  useEffect(() => {
    if (!settled || panel || study || keepTitles || pinned || clean || reduced)
      return
    const timer = window.setTimeout(() => setFaded(true), 9500)
    return () => clearTimeout(timer)
  }, [settled, panel, study, title, keepTitles, pinned, clean, reduced])
  useEffect(() => {
    if (clean) restoreButton.current?.focus({ preventScroll: true })
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || panel) return
      if (clean) {
        setClean(false)
        requestAnimationFrame(() => viewingButton.current?.focus())
      } else if (study) {
        useObservation.getState().close()
        requestAnimationFrame(() =>
          view.current?.querySelector<HTMLButtonElement>('.point')?.focus(),
        )
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [clean, panel, study])
  useEffect(() => {
    let current = true
    void readJournal().then(({ ids, persistent }) => {
      if (!current) return
      setSaved((previous) => [...new Set([...previous, ...ids])])
      if (!persistent) setTemporary(true)
    })
    const sync = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => {
      current = false
      document.removeEventListener('fullscreenchange', sync)
    }
  }, [])
  const collect = (id: string) => {
    const collected = () =>
      setSaved((list) => (list.includes(id) ? list : [...list, id]))
    void recordDiscovery(id).then(collected, () => {
      setTemporary(true)
      collected()
    })
  }
  const openNote = (entry: Discovery) => {
    setNote(entry)
    setPanel('note')
    collect(entry.id)
  }
  const openStudy = (id: StudyId) => {
    const env = environments.find((e) => studyByEnvironment[e.id] === id)!
    setPanel(null)
    if (id === 'stellar-lives') setSight('Nebula')
    if (useJourney.getState().position !== env.anchor) go(env.anchor)
    useObservation.getState().open(id)
    collect(id)
  }
  const closeStudy = () => {
    useObservation.getState().close()
    requestAnimationFrame(() =>
      view.current?.querySelector<HTMLButtonElement>('.point')?.focus(),
    )
  }
  const travel = (position: number) => {
    setPanel(null)
    useObservation.getState().close()
    go(position)
  }
  const restore = () => {
    setClean(false)
    requestAnimationFrame(() => viewingButton.current?.focus())
  }

  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      setFullMessage('')
    } catch {
      setFullMessage('Fullscreen is unavailable in this view.')
    }
  }
  return (
    <main
      className="observatory"
      data-environment={active.id}
      data-clean={clean}
      data-study={!!study}
    >
      <header hidden={clean}>
        <div className="brand">
          <Emblem />
          <span>Beyond Zero</span>
        </div>
        <div className="brand-caption mono">Interactive documentary</div>
        <nav className="header-actions" aria-label="Experience tools">
          <button
            className="journal-button"
            aria-label="Field journal"
            onClick={() => setPanel('journal')}
          >
            <Icon name="book" size={17} />
            <span>Field journal</span>
          </button>
          <span className="header-divider" />
          <button
            className={'sound-button ' + (ambience.enabled ? 'on' : '')}
            aria-pressed={ambience.enabled}
            aria-label={ambience.enabled ? 'Turn sound off' : 'Turn sound on'}
            onClick={() => void ambience.toggle()}
          >
            <Icon name="audio" size={19} />
            <span>
              {silentSky && ambience.enabled
                ? 'Vacuum · silent'
                : 'Sound ' + (ambience.enabled ? 'on' : 'off')}
            </span>
          </button>
          <button
            ref={viewingButton}
            className="view-mode"
            title="Hide interface · Escape or tap to return"
            aria-label="Hide interface"
            onClick={() => {
              useObservation.getState().close()
              setClean(true)
            }}
          >
            <Icon name="view" size={18} />
          </button>
        </nav>
      </header>
      <section
        className="viewport"
        ref={view}
        aria-label="Interactive environment"
      >
        <Backdrop
          lowPower={lowPower}
          lamp={lamp}
          web={cosmicWeb}
          sight={sight}
        />
        <SkyReadout
          sight={sight}
          onSight={setSight}
          clean={clean}
          web={cosmicWeb}
          onWeb={() => setCosmicWeb((x) => !x)}
        />
        {!clean && (
          <OceanReadout
            lamp={lamp}
            onLamp={() => setLamp(!lamp)}
            study={!!study}
          />
        )}

        {clean ? (
          <button
            ref={restoreButton}
            className="restore-view"
            aria-label="Restore interface"
            onClick={restore}
          >
            <span>Show interface</span>
          </button>
        ) : (
          <>
            {!study && (
              <>
                <div
                  className={
                    'narrative ' + (hideIntroduction ? 'is-faded' : '')
                  }
                  inert={hideIntroduction}
                  key={title}
                  onFocusCapture={() => setPinned(true)}
                >
                  <div className="eyebrow mono">
                    <span className="little-line" />
                    {alternate
                      ? 'Stellar neighborhood · Alternate sightline'
                      : active.region}
                  </div>
                  <h1 ref={heading} tabIndex={-1}>
                    {title.split(' ').slice(0, -1).join(' ')}{' '}
                    <em>{title.split(' ').at(-1)}</em>
                    <span>.</span>
                  </h1>
                  <p>{description}</p>
                  {active.id === 'cosmos' &&
                    title === 'Cosmic frontier' &&
                    settled &&
                    atAnchor && (
                      <div className="terminal-sounding">
                        <i />
                        End of ascent <span>Observable radius ≈46 Gly</span>
                      </div>
                    )}
                  {title === 'Challenger Deep' && (
                    <div className="terminal-sounding">
                      <i />
                      End of descent <span>Survey uncertainty ±6 m</span>
                    </div>
                  )}
                  {localNotes.length > 0 && (
                    <button
                      className="field-note"
                      onClick={() =>
                        openNote(
                          localNotes.find((n) => n.id !== currentStudy) ??
                            localNotes[0]!,
                        )
                      }
                    >
                      <span className="note-icon">
                        <Icon name="book" size={16} />
                      </span>
                      Field note
                    </button>
                  )}
                </div>
                {hideIntroduction && (
                  <button
                    className="recall"
                    onClick={() => {
                      setFaded(false)
                      setPinned(true)
                      requestAnimationFrame(() =>
                        heading.current?.focus({ preventScroll: true }),
                      )
                    }}
                  >
                    <Icon name="info" size={16} />
                    Show environment details
                  </button>
                )}
                <JourneyMap
                  onTravel={travel}
                  onExpand={() => setPanel('atlas')}
                />
                {currentStudy && atAnchor && settled && (
                  <ObservationPoint
                    id={currentStudy}
                    onClick={() => openStudy(currentStudy)}
                  />
                )}
              </>
            )}
            {study && (
              <>
                <ProbeProjection id={study} />
                {isSpaceStudy(study) ? (
                  <SpaceStudy
                    key={study}
                    id={study}
                    still={lowPower || reduced}
                    onClose={closeStudy}
                    onSource={() =>
                      openNote(discoveries.find((n) => n.id === study)!)
                    }
                  />
                ) : isOceanStudy(study) ? (
                  <OceanStudy
                    key={study}
                    id={study}
                    onClose={closeStudy}
                    still={lowPower || reduced}
                    onSource={() =>
                      openNote(discoveries.find((n) => n.id === study)!)
                    }
                  />
                ) : (
                  <FieldStudy
                    id={study}
                    still={lowPower}
                    onClose={closeStudy}
                    onSource={() =>
                      openNote(discoveries.find((n) => n.id === study)!)
                    }
                  />
                )}
              </>
            )}
          </>
        )}
      </section>
      {!clean && (
        <Instruments
          sightDistance={
            alternate ? (sight === 'Proxima b' ? 4.24 : 40) : undefined
          }
          lowPower={lowPower}
          onMap={() => setPanel('atlas')}
          onSettings={() => setPanel('settings')}
          onTravel={() => useObservation.getState().close()}
        />
      )}
      <span className="sr-only" role="status">
        {clean
          ? 'Unobstructed view. Tap the scene or press Escape to restore the interface.'
          : title}
      </span>
      {(fullMessage || ambience.failed) && (
        <p role="status" className="notice">
          {fullMessage || 'Audio is unavailable in this browser.'}
        </p>
      )}
      {panel && (
        <Panel
          title={
            panel === 'note'
              ? 'Field note'
              : panel === 'journal'
                ? 'Field journal'
                : panel === 'atlas'
                  ? 'Journey map'
                  : 'Display settings'
          }
          onClose={() => setPanel(null)}
        >
          {panel === 'note' && note && (
            <article>
              <div className="eyebrow mono">
                {environments.find((e) => e.id === note.environment)?.region}
              </div>
              <h3>{note.title}</h3>
              <p>{note.body}</p>
              <a href={note.source.url} target="_blank" rel="noreferrer">
                {note.source.name} ↗
              </a>
              {note.references?.map((ref) => (
                <p key={ref.url}>
                  <a href={ref.url} target="_blank" rel="noreferrer">
                    {ref.name} ↗
                  </a>
                </p>
              ))}
              <div className="saved">
                <Icon name="check" size={15} />
                {!saved.includes(note.id)
                  ? 'Saving field note…'
                  : temporary
                    ? 'Collected for this session'
                    : 'Collected in your field journal'}
              </div>
              {noteStudy && noteStudy.source.url !== note.source.url && (
                <>
                  <p>{noteStudy.body}</p>
                  <a
                    href={noteStudy.source.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {noteStudy.source.name} ↗
                  </a>
                </>
              )}
              {note.id in studies && (
                <button
                  className="list-button"
                  onClick={() => openStudy(note.id as StudyId)}
                >
                  {pointLabels[note.id as StudyId]}
                  <Icon name="arrow" size={16} />
                </button>
              )}
              {relatedNotes.map((n) => (
                <button
                  className="list-button"
                  key={n.id}
                  onClick={() => openNote(n)}
                >
                  {n.title}
                </button>
              ))}
            </article>
          )}
          {panel === 'journal' && (
            <>
              <p>
                {saved.length
                  ? 'Field notes collected on your journey.'
                  : 'Explore a point of interest or open a field note to collect it here.'}
              </p>
              {discoveries
                .filter((item) => saved.includes(item.id))
                .map((entry) => (
                  <button
                    key={entry.id}
                    className="list-button"
                    onClick={() => openNote(entry)}
                  >
                    {entry.title}
                    <Icon name="book" />
                  </button>
                ))}
              {temporary && (
                <small>
                  Journal storage is available for this session only.
                </small>
              )}
            </>
          )}
          {panel === 'atlas' && <JourneyMap expanded onTravel={travel} />}
          {panel === 'settings' && (
            <>
              <p>
                Rendering quality adapts to frame rate. Choose low power to
                explore with still imagery.
              </p>
              <label className="setting">
                <span>Low power</span>
                <input
                  type="checkbox"
                  checked={lowPower}
                  onChange={(e) => setLowPower(e.target.checked)}
                />
              </label>
              <label className="setting">
                Keep introductions visible
                <input
                  type="checkbox"
                  checked={keepTitles}
                  onChange={(e) => {
                    setKeepTitles(e.target.checked)
                    setFaded(false)
                  }}
                />
              </label>
              {document.fullscreenEnabled && (
                <button
                  className="list-button"
                  onClick={() => void toggleFull()}
                >
                  {full ? 'Exit fullscreen' : 'Enter fullscreen'}
                  <Icon name="expand" size={16} />
                </button>
              )}
              <small>
                System motion preference · {reduced ? 'Reduced' : 'Standard'}
              </small>
            </>
          )}
        </Panel>
      )}
    </main>
  )
}
