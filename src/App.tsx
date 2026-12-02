import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useJourney } from './journey/store'
import { narrationAt } from './environments/narration'
import { useNavigation } from './journey/useNavigation'
import { Backdrop } from './render/Backdrop'
import { environments } from './environments/registry'
import {
  FieldJournal,
  FieldNote,
  type JournalMode,
} from './discovery/FieldJournal'
import { OceanStudy } from './discovery/OceanStudy'
import { SpaceStudy } from './discovery/SpaceStudy'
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
} from './discovery/FieldStudy'
import { studyByEnvironment, type StudyId } from './discovery/studies'
import { useObservation } from './discovery/observation'
import { isOceanStudy } from './discovery/studies'
import type { Sightline } from './render/worldFrame'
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
  const [journalMode, setJournalMode] = useState<JournalMode | null>(null)
  const [journalPlace, setJournalPlace] = useState('surface')
  const [saved, setSaved] = useState<string[]>([])
  const [temporary, setTemporary] = useState(false)
  const [lowPower, setLowPower] = useState(false)
  const [renderFailure, setRenderFailure] = useState<
    'download' | 'context' | null
  >(null)
  const renderLost = renderFailure !== null
  const stopRenderer = useCallback(
    (reason: 'download' | 'context' = 'context') => setRenderFailure(reason),
    [],
  )
  const still = lowPower || reduced || renderLost
  const [sight, setSight] = useState<Sightline>('Nebula')
  const inStellarView = useJourney((s) => Math.abs(s.position - 6) < 0.01)
  const alternate = inStellarView && sight !== 'Nebula'
  const title = alternate ? sight : active.title
  const [cosmicWeb, setCosmicWeb] = useState(false)
  const description = alternate
    ? sight === 'Proxima b'
      ? 'A red dwarf lights this imagined rocky world. A slight wobble in the star’s motion revealed the planet.'
      : 'This rocky world crosses a cool red star every six days. Astronomers study the starlight during those transits for traces of an atmosphere.'
    : title === 'Cosmic frontier' && !cosmicWeb
      ? 'These galaxies appear side by side in Webb’s image, but their light left at different times. Follow it back, or pull away to see the cosmic web.'
      : active.description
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
  const soundLabel = !ambience.enabled
    ? 'Sound off'
    : !ambience.playing
      ? 'Sound ready'
      : silentSky
        ? ambience.spaceScore
          ? 'Space score'
          : 'Ambience silent'
        : 'Sound on'
  const soundAction = ambience.enabled ? 'Turn sound off' : 'Turn sound on'
  const showSoundMode =
    soundLabel === 'Space score' || soundLabel === 'Ambience silent'
  const fieldNote = discoveries.find(
    (entry) => entry.environment === active.id && entry.id !== currentStudy,
  )

  const arrival =
    settled && atAnchor && (active.id === 'hadal' || active.id === 'cosmos')
  const showJournal = () => {
    setJournalMode(null)
    setJournalPlace(active.id)
    setPanel('journal')
  }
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
    setJournalPlace(entry.environment)
    setNote(entry)
    setPanel('note')
    collect(entry.id)
  }
  const openStudy = (id: StudyId) => {
    const env = environments.find((e) => studyByEnvironment[e.id] === id)!
    setPanel(null)
    if (id === 'stellar-lives') setSight('Nebula')
    if (useJourney.getState().position !== env.anchor) go(env.anchor)
    if (useObservation.getState().id !== id) {
      useObservation.getState().open(id)
      ambience.cue()
    }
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
        <nav className="header-actions" aria-label="Experience tools">
          <button
            className="journal-button"
            aria-label="Field journal"
            onClick={showJournal}
          >
            <Icon name="book" size={17} />
            <span>Field journal</span>
          </button>
          <span className="header-divider" />
          <button
            className={'sound-button ' + (ambience.enabled ? 'on' : '')}
            aria-pressed={ambience.enabled}
            data-score={soundLabel === 'Space score'}
            title={
              soundLabel === 'Sound ready'
                ? 'Sound resumes on your next interaction'
                : soundLabel
            }
            aria-description={soundLabel}
            aria-label={
              showSoundMode ? soundLabel + ' · ' + soundAction : soundAction
            }
            onClick={() => void ambience.toggle()}
          >
            <Icon name="audio" size={19} />
            <span>{showSoundMode ? soundLabel : soundAction}</span>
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
          lowPower={lowPower || renderLost}
          onUnavailable={stopRenderer}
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
                  {arrival && (
                    <div className="arrival">
                      <div className="terminal-sounding">
                        <i />
                        {active.id === 'hadal'
                          ? 'Deepest sounding'
                          : 'Observable horizon'}
                        <span>
                          {active.id === 'hadal'
                            ? '10,935 ±6 m'
                            : '≈46 billion light-years today'}
                        </span>
                      </div>
                      <div className="arrival-routes">
                        <button onClick={() => travel(0)}>
                          Return to sea level
                        </button>
                        <button
                          onClick={() => travel(active.id === 'hadal' ? 1 : -1)}
                        >
                          {active.id === 'hadal'
                            ? 'Explore the clouds'
                            : 'Explore the reef'}
                        </button>
                      </div>
                    </div>
                  )}
                  {fieldNote && (
                    <button
                      className="field-note"
                      onClick={() => openNote(fieldNote)}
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
                      flushSync(() => {
                        setFaded(false)
                        setPinned(true)
                      })
                      heading.current?.focus({ preventScroll: true })
                    }}
                  >
                    <Icon name="info" size={16} />
                    Show environment details
                  </button>
                )}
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
                    still={still}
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
                    still={still}
                    onSource={() =>
                      openNote(discoveries.find((n) => n.id === study)!)
                    }
                  />
                ) : (
                  <FieldStudy
                    id={study}
                    still={still}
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
          pageId={panel === 'note' ? note?.id : panel}
          title={
            panel === 'note'
              ? 'Field note'
              : panel === 'journal'
                ? 'Field journal'
                : panel === 'atlas'
                  ? 'Journey map'
                  : 'Experience settings'
          }
          onClose={() => setPanel(null)}
        >
          {panel === 'note' && note && (
            <FieldNote
              note={note}
              temporary={temporary}
              saved={saved.includes(note.id)}
              onIndex={() => setPanel('journal')}
              onVisit={(env) => travel(env.anchor)}
              onStudy={openStudy}
              onOpen={openNote}
            />
          )}
          {panel === 'journal' && (
            <FieldJournal
              mode={journalMode ?? (saved.length ? 'history' : 'places')}
              onMode={setJournalMode}
              saved={saved}
              temporary={temporary}
              place={environments.find((e) => e.id === journalPlace)!}
              onPlace={(id) => {
                setJournalMode('places')
                setJournalPlace(id)
              }}
              onOpen={(entry) => {
                setJournalMode(
                  journalMode ?? (saved.length ? 'history' : 'places'),
                )
                openNote(entry)
              }}
              onVisit={(env) => travel(env.anchor)}
            />
          )}
          {panel === 'atlas' && <JourneyMap onTravel={travel} />}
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
              {renderLost && !lowPower && !reduced && (
                <button
                  className="study-source"
                  onClick={() => {
                    if (renderFailure === 'download') window.location.reload()
                    else setRenderFailure(null)
                  }}
                >
                  {renderFailure === 'download'
                    ? 'Reload at sea level to download live graphics'
                    : 'Retry live rendering'}
                </button>
              )}
              <label className="setting score-setting">
                <span>
                  Original space score
                  <small>
                    Optional music for the journey beyond the atmosphere.
                  </small>
                </span>
                <input
                  type="checkbox"
                  checked={ambience.spaceScore}
                  onChange={(e) => ambience.setSpaceScore(e.target.checked)}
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
