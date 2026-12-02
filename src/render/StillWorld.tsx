import type { CSSProperties } from 'react'
import type { WorldFrame } from './worldFrame'
import { worldMap } from './worldFrame'
export function StillWorld({ frame }: { frame: WorldFrame }) {
  return (
    <div
      className={
        'still-world' +
        (frame.index === 6 ? ' ringed' : '') +
        (frame.atlas ? ' atlas' : '') +
        (frame.index > 8 ? ' exoplanet' : '')
      }
      data-passage={!frame.atlas && frame.transfer === undefined}
      style={
        {
          opacity: frame.weight,
          '--globe-x': frame.x * 100 + '%',
          '--globe-y': (1 - frame.y) * 100 + '%',
          '--diameter': frame.radius * 200 + 'vh',
          '--portrait-diameter': frame.radius * 220 + 'vw',
        } as CSSProperties
      }
    >
      <div className="static-globe">
        <div
          className="globe-surface"
          style={{
            backgroundImage: `radial-gradient(ellipse at 22% 24%, transparent 5%, #0002 31%, #010409ec 81%),url(${worldMap(frame.index)})`,
          }}
        />
      </div>
    </div>
  )
}
