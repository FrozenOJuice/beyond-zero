import {
  lazy,
  Suspense,
  Component,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { useJourney } from '../journey/store'
import { environments } from '../environments/registry'
import { sampleJourney } from '../journey/model'
import { useObservation } from '../discovery/observation'
import { sampleMigration } from '../discovery/oceanModels'
import { sampleLight } from '../discovery/studies'
import { useOceanPlates } from './useOceanPlates'
import { oceanStops, reefDeparture, stationVisibility } from './deepWater'
import { MigrationSchool } from './MigrationSchool'
import { opticalFrame } from './optics'

const Landscape = lazy(() => import('./Scene'))
const surface = environments.find((e) => e.anchor === 0)!
class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export function Backdrop({
  lowPower,
  lamp,
}: {
  lowPower: boolean
  lamp: boolean
}) {
  const position = useJourney((s) => s.position)
  const reduced = useJourney((s) => s.reduced)
  const { lower, upper } = sampleJourney(Math.max(-1, position))
  const next =
    position > 0 ? upper : position < 0 && position > -1.98 ? lower : null
  const { waterline, cloud, mist } = opticalFrame(position)
  const [sea, setSea] = useState<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState<HTMLImageElement | null>(null)
  useEffect(() => {
    if (!next) setLoaded(null)
  }, [next])
  const study = useObservation((s) => s.id)
  const value = useObservation((s) => s.value)
  const plates = useOceanPlates(position, study === 'whale-fall' ? value : null)
  const abyssStage =
    study === 'whale-fall' && value < 2
      ? plates.get(
          value === 0
            ? '/media/abyss-early.webp'
            : '/media/abyss-enrichment.webp',
        )
      : undefined
  const [lost, setLost] = useState(false)
  const stopEffects = useCallback(() => setLost(true), [])
  const destination =
    next && loaded?.getAttribute('src') === next.image ? loaded : null
  const edge = (1 - waterline) * 100
  return (
    <div className="backdrop" aria-hidden="true">
      <img
        className="scene-plate"
        alt=""
        src={surface.image}
        style={{ objectPosition: '68% center' }}
        onLoad={(e) => setSea(e.currentTarget)}
      />
      {next && (
        <img
          key={next.id}
          className="scene-plate"
          alt=""
          src={next.image}
          onLoad={(e) => setLoaded(e.currentTarget)}
          style={
            position > 0
              ? {
                  opacity: Math.min(1, cloud * 2.1),
                  objectPosition: '84% center',
                  maskImage:
                    'linear-gradient(170deg,transparent ' +
                    (82 - 188 * cloud) +
                    '%,black ' +
                    (129 - 145 * cloud) +
                    '%)',
                }
              : {
                  objectPosition: '66% center',
                  maskImage:
                    'linear-gradient(180deg, transparent ' +
                    (edge - 2) +
                    '%, black ' +
                    (edge + 2) +
                    '%)',
                }
          }
        />
      )}
      {position > 0 && destination && (
        <div className="mist" style={{ opacity: mist * 0.48 }} />
      )}
      {study === 'fading-light' && (
        <div
          className="static-probe"
          style={{
            backgroundColor:
              'rgb(' +
              sampleLight(value)
                .bands.map((b) =>
                  Math.round(255 * Math.pow(b.transmission, 1 / 2.2)),
                )
                .join(' ') +
              ')',
          }}
        />
      )}
      {position < -1 && (
        <div
          className="deep-medium"
          style={{ opacity: reefDeparture(position) }}
        />
      )}
      {oceanStops.map((env) => {
        const img = (env.id === 'abyss' && abyssStage) || plates.get(env.image)
        if (!img) return null
        return (
          <img
            alt=""
            key={env.id}
            className="scene-plate deep-static"
            src={img.src}
            style={{
              objectPosition: env.focus! * 100 + '% center',
              opacity: stationVisibility(position, env.anchor),
              filter:
                env.id === 'midnight' && !lamp
                  ? 'brightness(.48) saturate(.7)'
                  : env.id === 'twilight' && study === 'night-migration'
                    ? 'brightness(' +
                      (0.64 + 0.36 * sampleMigration(value).dayFraction) +
                      ')'
                    : undefined,
            }}
          />
        )
      })}
      {sea && !lost && !lowPower && !reduced && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Landscape
              sea={sea}
              destination={destination}
              plates={plates}
              abyssStage={abyssStage}
              lamp={lamp}
              onUnavailable={stopEffects}
            />
          </Suspense>
        </SceneBoundary>
      )}

      {Math.abs(position + 2) < 0.92 && (
        <MigrationSchool
          position={position}
          still={lowPower || lost || reduced}
        />
      )}
      <div className="scene-shade" />
    </div>
  )
}
