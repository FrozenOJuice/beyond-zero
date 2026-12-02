import {
  lazy,
  Suspense,
  Component,
  useCallback,
  useState,
  type ReactNode,
} from 'react'
import { useJourney } from '../journey/store'
import { environments } from '../environments/registry'
import { sampleJourney } from '../journey/model'
import { useObservation } from '../discovery/observation'
import { sampleLight } from '../discovery/studies'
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
export function Backdrop({ lowPower }: { lowPower: boolean }) {
  const position = useJourney((s) => s.position)
  const reduced = useJourney((s) => s.reduced)
  const { lower, upper } = sampleJourney(position)
  const next = position > 0 ? upper : position < 0 ? lower : null
  const { waterline, cloud, mist } = opticalFrame(position)
  const [sea, setSea] = useState<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState<HTMLImageElement | null>(null)
  const study = useObservation((s) => s.id)
  const value = useObservation((s) => s.value)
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
      {sea && !lost && !lowPower && !reduced && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Landscape
              sea={sea}
              destination={destination}
              onUnavailable={stopEffects}
            />
          </Suspense>
        </SceneBoundary>
      )}

      <div className="scene-shade" />
    </div>
  )
}
