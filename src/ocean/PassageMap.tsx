import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from '../interface/Icons'
import { passageStops, type PassageStop } from './passageStops'

function StopButton({
  stop,
  current,
  showReference,
  onJump,
}: {
  stop: PassageStop
  current?: boolean
  showReference?: boolean
  onJump: (q: number) => void
}) {
  return (
    <button
      type="button"
      className="water-route-stop"
      aria-current={current ? 'location' : undefined}
      aria-description={showReference ? undefined : stop.reference}
      onClick={() => onJump(stop.q)}
    >
      <span className="water-route-node" aria-hidden="true" />
      <span>
        <span className="sr-only">Jump to </span>
        {stop.place}
      </span>
      <span className="water-route-measure">
        {stop.distance}
        {showReference && <small>{stop.reference}</small>}
      </span>
    </button>
  )
}

export function PassageMap({
  q,
  place,
  children,
  onJump,
  onOpen,
}: {
  q: number
  place: string
  children: ReactNode
  onJump: (q: number) => void
  onOpen: () => void
}) {
  const otherStops = passageStops.filter((stop) => stop.place !== place)
  const firstBelow = otherStops.findIndex((stop) => stop.q < q)
  const split = firstBelow === -1 ? otherStops.length : firstBelow
  // Keep five rows near either end by filling the available side.
  const start = Math.max(0, Math.min(split - 2, otherStops.length - 4))
  const above = otherStops.slice(start, split)
  const below = otherStops.slice(split, start + 4)
  return (
    <nav className="water-route" aria-label="Nearby journey areas">
      <div className="water-route-track">
        {above.map((stop) => (
          <StopButton key={stop.q} stop={stop} onJump={onJump} />
        ))}
        <div className="water-route-current" aria-current="location">
          <span className="water-route-node" aria-hidden="true" />
          <div>{children}</div>
        </div>
        {below.map((stop) => (
          <StopButton key={stop.q} stop={stop} onJump={onJump} />
        ))}
      </div>
      <button
        type="button"
        className="water-route-all"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true })
          onOpen()
        }}
      >
        <Icon name="map" size={16} />
        All areas
      </button>
    </nav>
  )
}

export function PassageAreaList({
  place,
  onJump,
}: {
  place: string
  onJump: (q: number) => void
}) {
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const rows = list.current
    const current = rows?.querySelector<HTMLElement>(
      '[aria-current="location"]',
    )
    if (rows && current)
      rows.scrollTop =
        current.offsetTop - (rows.clientHeight - current.offsetHeight) / 2
  }, [place])
  return (
    <ol
      ref={list}
      className="water-route-list"
      role="list"
      aria-label="Journey stops"
    >
      {passageStops.map((stop) => (
        <li key={stop.q}>
          <StopButton
            stop={stop}
            current={stop.place === place}
            showReference
            onJump={onJump}
          />
        </li>
      ))}
    </ol>
  )
}
