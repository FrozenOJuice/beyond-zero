import { useEffect, useState } from 'react'
import { type Discovery } from '../discovery/catalog'
import {
  FieldJournal,
  FieldNote,
  type JournalMode,
} from '../discovery/FieldJournal'
import { readJournal, recordDiscovery } from '../discovery/journal'
import { studyByEnvironment, type StudyId } from '../discovery/studies'
import { environments, type Environment } from '../environments/registry'
import { Panel } from '../interface/Panel'
import { stopForStudy } from './passageStops'

export function PassageJournal({
  current,
  close,
  visit,
}: {
  current: StudyId | undefined
  close: () => void
  visit: (q: number, study?: StudyId) => void
}) {
  const [mode, setMode] = useState<JournalMode>('places')
  const [place, setPlace] = useState(
    () =>
      environments.find(
        (environment) => studyByEnvironment[environment.id] === current,
      ) ?? environments.find((environment) => environment.id === 'surface')!,
  )
  const [note, setNote] = useState<Discovery | null>(null)
  const [history, setHistory] = useState<{
    ids: string[]
    persistent: boolean
  }>({
    ids: [],
    persistent: true,
  })
  useEffect(() => {
    let active = true
    void readJournal().then((next) => {
      if (active) {
        setHistory((previous) => ({
          ids: [...new Set([...next.ids, ...previous.ids])],
          persistent: next.persistent && previous.persistent,
        }))
      }
    })
    return () => {
      active = false
    }
  }, [])
  function open(entry: Discovery) {
    setNote(entry)
    void recordDiscovery(entry.id).then(
      () => remember(true),
      () => remember(false),
    )
    function remember(persistent: boolean) {
      setHistory((previous) => ({
        persistent: previous.persistent && persistent,
        ids: previous.ids.includes(entry.id)
          ? previous.ids
          : [...previous.ids, entry.id],
      }))
    }
  }
  function visitPlace(environment: Environment) {
    visit(stopForStudy(studyByEnvironment[environment.id]!).q)
  }
  return (
    <Panel title="Field journal" pageId={note?.id} onClose={close}>
      {note ? (
        <FieldNote
          note={note}
          saved={history.ids.includes(note.id)}
          temporary={!history.persistent}
          onIndex={() => setNote(null)}
          onVisit={visitPlace}
          onStudy={(id) => visit(stopForStudy(id).q, id)}
          onOpen={open}
        />
      ) : (
        <FieldJournal
          saved={history.ids}
          temporary={!history.persistent}
          mode={mode}
          onMode={setMode}
          place={place}
          onPlace={(id) =>
            setPlace(environments.find((environment) => environment.id === id)!)
          }
          onOpen={open}
          onVisit={visitPlace}
        />
      )}
    </Panel>
  )
}
