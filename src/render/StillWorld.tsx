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
      style={{ opacity: frame.weight }}
    >
      <div
        className="static-globe"
        style={{
          backgroundImage: `radial-gradient(ellipse at 22% 24%, transparent 5%, #0002 31%, #010409ec 81%),url(${worldMap(frame.index)})`,
        }}
      />
    </div>
  )
}
