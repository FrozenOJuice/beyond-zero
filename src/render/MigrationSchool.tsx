import { useObservation } from '../discovery/observation'
import { sampleMigration } from '../discovery/oceanModels'
import { stationVisibility } from './deepWater'

// Register an independently moving school in front of the jelly's distant water.
const members = Array.from({ length: 22 }, (_, i) => {
  const phase = i * 2.39996
  return {
    x: 15 + ((i * 17) % 60),
    spread: Math.sin(phase) * 7 + Math.cos(phase * 0.37) * 4,
    size: 14 + ((i * 7) % 27),
    phase,
  }
})
export function MigrationSchool({
  position,
  still,
}: {
  position: number
  still: boolean
}) {
  const hour = useObservation((s) =>
    s.id === 'night-migration' ? s.value : 12,
  )
  const profile = sampleMigration(hour)
  return (
    <div
      className={'migration-school' + (still ? ' still' : '')}
      aria-hidden="true"
      style={{ opacity: stationVisibility(position, -2) }}
    >
      {members.map((m, i) => (
        <div
          key={i}
          className="school-lane"
          style={{
            left: m.x + '%',
            top:
              -18 +
              profile.dayFraction * 64 +
              m.spread +
              (position + 2) * 22 +
              '%',
            opacity: 0.26 + 0.44 * (m.size / 40),
          }}
        >
          <img
            src="/media/lanternfish.webp"
            alt=""
            width={m.size}
            height={m.size / 3}
            style={{
              width: m.size,
              animationDelay: -i * 1.8 + 's',
              animationDuration: 9 + (m.phase % 8) + 's',
            }}
          />
        </div>
      ))}
    </div>
  )
}
