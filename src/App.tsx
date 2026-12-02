import { useEffect, useRef, useState } from 'react'
import { useJourney } from './journey/store'
import { sampleJourney } from './journey/model'
import { useNavigation } from './journey/useNavigation'
import { Backdrop } from './render/Backdrop'
import { environments } from './environments/registry'
import { discoveries, type Discovery } from './discovery/catalog'
import { readJournal, recordDiscovery } from './discovery/journal'
import { useAmbience } from './audio/useAmbience'
import { Emblem, Icon } from './interface/Icons'
import { Instruments, Ruler } from './interface/Instruments'
import { Panel } from './interface/Panel'
type PanelName = 'journal' | 'note' | 'atlas' | 'settings' | null

export default function App() {
  const view = useRef<HTMLElement>(null)
  const active = useJourney((s) => sampleJourney(s.position).active)
  const reduced = useJourney((s) => s.reduced)
  const go = useJourney((s) => s.go)

  const [panel, setPanel] = useState<PanelName>(null)
  const [note, setNote] = useState<Discovery>()
  const [saved, setSaved] = useState<string[]>([])
  const [temporary, setTemporary] = useState(false)
  const [lowPower, setLowPower] = useState(false)
  const [full, setFull] = useState(false)
  const [fullMessage, setFullMessage] = useState('')
  const ambience = useAmbience()
  const localNotes = discoveries.filter(
    (item) => item.environment === active.id,
  )

  useNavigation(view, !!panel)
  useEffect(() => {
    let current = true
    readJournal()
      .then((ids) => {
        if (current) setSaved((previous) => [...new Set([...previous, ...ids])])
      })
      .catch(() => {
        if (current) setTemporary(true)
      })
    const sync = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => {
      current = false
      document.removeEventListener('fullscreenchange', sync)
    }
  }, [])
  const openNote = (entry: Discovery) => {
    setNote(entry)
    setPanel('note')
    setSaved((list) => (list.includes(entry.id) ? list : [...list, entry.id]))
    void recordDiscovery(entry.id).catch(() => setTemporary(true))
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
    <main className="observatory">
      <header>
        <div className="brand">
          <Emblem />
          <span>Beyond Zero</span>
        </div>
        <div className="brand-caption mono">Interactive documentary</div>
        <nav className="header-actions" aria-label="Experience tools">
          <button
            className="journal-button"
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
            <span>Sound {ambience.enabled ? 'on' : 'off'}</span>
          </button>
          {document.fullscreenEnabled && (
            <button
              className="fullscreen-button"
              aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
              onClick={() => void toggleFull()}
            >
              <Icon name="expand" size={16} />
            </button>
          )}
        </nav>
      </header>
      <section
        className="viewport"
        ref={view}
        aria-label="Interactive environment"
      >
        <Backdrop lowPower={lowPower} />
        <div className="view-tag mono">
          <i />
          Expedition view
        </div>
        <div className="reticle" aria-hidden="true" />
        <div className="narrative" key={active.id}>
          <div className="eyebrow mono">
            <span className="little-line" />
            Environment {active.number}
            <span className="slash">/</span>
            {active.region}
          </div>
          <h1>
            {active.title}
            <span>.</span>
          </h1>
          <p>{active.description}</p>
          {localNotes.length > 0 && (
            <button
              className="field-note"
              onClick={() => openNote(localNotes[0]!)}
            >
              <Icon name="book" size={16} />
              Field note <span className="note-plus">+</span>
            </button>
          )}
        </div>
        <Ruler />
        <div className="image-caption mono">
          <span className="caption-cross">+</span> Earth <span>/</span> Vertical
          transect
        </div>
        <div className="frame-corner" aria-hidden="true" />
      </section>
      <Instruments atlas={() => setPanel('atlas')} />
      <footer>
        <div className="desktop-hint">
          <Icon name="mouse" size={14} />
          <span>Scroll to travel</span>
          <i />
          <kbd>↑</kbd>
          <kbd>↓</kbd>
          <span>Arrow keys</span>
        </div>
        <div className="touch-hint">Swipe to travel</div>
        <button onClick={() => setPanel('settings')}>
          <span className="quality-dot" />
          {reduced
            ? 'Reduced motion'
            : lowPower
              ? 'Low power'
              : 'Adaptive quality'}
          <Icon name="adjust" size={14} />
        </button>
      </footer>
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
                  ? 'Journey profile'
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
              <div className="saved">
                <Icon name="check" size={15} />
                {temporary
                  ? 'Collected for this session'
                  : 'Collected in your field journal'}
              </div>
              {localNotes.length > 1 &&
                localNotes
                  .filter((n) => n.id !== note.id)
                  .map((n) => (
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
                  : 'Open a field note in the expedition view to collect it here.'}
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
          {panel === 'atlas' && (
            <>
              <p>Choose a reference point along the vertical transect.</p>
              {[...environments].reverse().map((env) => (
                <button
                  key={env.id}
                  className="list-button"
                  onClick={() => {
                    setPanel(null)
                    go(env.anchor)
                  }}
                >
                  <span>{env.title}</span>
                  <small>{env.meters.toLocaleString('en-US')} m</small>
                </button>
              ))}
            </>
          )}
          {panel === 'settings' && (
            <>
              <p>
                Rendering quality adapts to frame rate. Low power uses still
                environments and turns off atmospheric particles.
              </p>
              <label className="setting">
                <span>Low power</span>
                <input
                  type="checkbox"
                  checked={lowPower}
                  onChange={(e) => setLowPower(e.target.checked)}
                />
              </label>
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
