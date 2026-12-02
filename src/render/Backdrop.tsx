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
import { sampleJourney } from '../journey/model'

const Atmospherics = lazy(() => import('./Scene'))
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

// Only the current transition pair gets image elements. Keep a decoded surface
// underneath while the browser fetches a newly entered region.
export function Backdrop({ lowPower }: { lowPower: boolean }) {
  const position = useJourney((s) => s.position)
  const reduced = useJourney((s) => s.reduced)
  const { lower, upper, blend } = sampleJourney(position)
  const [ready, setReady] = useState<ReadonlySet<string>>(new Set(['surface']))
  const [lost, setLost] = useState(false)
  const stopEffects = useCallback(() => setLost(true), [])
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  const layers = lower.id === upper.id ? [lower] : [lower, upper]
  const surfaceBase = { backgroundImage: 'url("/media/surface.webp")' }
  return (
    <div className="backdrop" aria-hidden="true" style={surfaceBase}>
      {layers.map((env, i) => (
        <img
          key={env.id}
          src={env.image}
          alt=""
          draggable={false}
          className="scene-plate"
          style={{
            opacity: ready.has(env.id)
              ? i === 1 && ready.has(lower.id)
                ? blend
                : 1
              : 0,
            transform: reduced
              ? undefined
              : 'scale(' +
                (1.015 + 0.025 * Math.abs(position - env.anchor)) +
                ')',
          }}
          onLoad={() =>
            setReady((previous) =>
              previous.has(env.id) ? previous : new Set([...previous, env.id]),
            )
          }
        />
      ))}
      {mounted && !lost && !lowPower && !reduced && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Atmospherics onUnavailable={stopEffects} />
          </Suspense>
        </SceneBoundary>
      )}
      <div className="scene-shade" />
    </div>
  )
}
