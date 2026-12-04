import { useState, useEffect } from 'react'
import { SpaceStudy } from '../discovery/SpaceStudy'
import { isSpaceStudy } from '../discovery/spaceStudies'
import { OceanStudy } from '../discovery/OceanStudy'
import { FieldStudy } from '../discovery/FieldStudy'
import { evidence } from '../discovery/evidence'
import { discoveries } from '../discovery/catalog'
import { isOceanStudy, studies, type StudyId } from '../discovery/studies'
import { Panel } from '../interface/Panel'
import { recordDiscovery } from '../discovery/journal'
export default function DepthStudy({
  id,
  close,
  still,
}: {
  id: StudyId
  close: () => void
  still: boolean
}) {
  const [source, setSource] = useState(false)
  const study = studies[id]
  useEffect(() => {
    void recordDiscovery(id).catch(() => {})
  }, [id])
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (
        !source &&
        e.key === 'Escape' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        close()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [close, source])
  return (
    <>
      {isSpaceStudy(id) ? (
        <SpaceStudy
          id={id}
          onClose={close}
          onSource={() => setSource(true)}
          still={still}
        />
      ) : isOceanStudy(id) ? (
        <OceanStudy
          id={id}
          onClose={close}
          onSource={() => setSource(true)}
          still={still}
        />
      ) : (
        <FieldStudy
          id={id}
          onClose={close}
          onSource={() => setSource(true)}
          still={still}
        />
      )}
      {source && (
        <Panel title={study.title} onClose={() => setSource(false)}>
          <p>{evidence[id].observation}</p>
          <p>{evidence[id].model}</p>
          <p>{study.body}</p>
          {[
            study.source,
            ...(discoveries.find((d) => d.id === id)?.references ?? []),
          ].map((s) => (
            <p key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.name}
              </a>
            </p>
          ))}
        </Panel>
      )}
    </>
  )
}
