import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { SRGBColorSpace, Texture, ShaderMaterial } from 'three'
import { useJourney } from '../journey/store'
import { sampleJourney } from '../journey/model'
import { opticalFrame } from './optics'
import { FishSchool } from './FishSchool'
import vertex from './shaders/landscape.vert?raw'
import fragment from './shaders/landscape.frag?raw'

interface SceneProps {
  sea: HTMLImageElement
  destination: HTMLImageElement | null
  onUnavailable: () => void
}
function textureFrom(image: HTMLImageElement) {
  const texture = new Texture(image)
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  return texture
}
function Landscape({ sea, destination, onUnavailable }: SceneProps) {
  const gl = useThree((s) => s.gl)
  const readiness = useRef(0)
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      seaPlate: { value: null as Texture | null },
      destination: { value: null as Texture | null },
      seaAspect: { value: 1 },
      otherAspect: { value: 1 },
      aspect: { value: 1 },
      time: { value: 0 },
      depthMeters: { value: 0 },
      travel: { value: 0 },
      waterline: { value: 0 },
      cloud: { value: 0 },
      mist: { value: 0 },
      reef: { value: 0 },
      otherReady: { value: 0 },
    }),
    [],
  )
  useLayoutEffect(() => {
    if (material.current) material.current.uniforms = uniforms
  }, [uniforms])
  useEffect(() => {
    const canvas = gl.domElement
    const lost = (event: Event) => {
      event.preventDefault()
      onUnavailable()
    }
    canvas.addEventListener('webglcontextlost', lost)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [gl, onUnavailable])
  useLayoutEffect(() => {
    const texture = textureFrom(sea)
    uniforms.seaPlate.value = texture
    uniforms.seaAspect.value = sea.naturalWidth / sea.naturalHeight
    return () => texture.dispose()
  }, [sea, uniforms])
  useLayoutEffect(() => {
    const texture = destination ? textureFrom(destination) : null
    uniforms.destination.value = texture ?? uniforms.seaPlate.value
    uniforms.otherAspect.value = destination
      ? destination.naturalWidth / destination.naturalHeight
      : 1
    readiness.current = 0
    return () => texture?.dispose()
  }, [destination, uniforms])
  useFrame(({ size }, dt) => {
    const position = useJourney.getState().position
    const optics = opticalFrame(position)
    // Bound the simulation step after returning to a backgrounded tab.
    uniforms.time.value += Math.min(dt, 0.1)
    readiness.current = destination
      ? Math.min(1, readiness.current + dt * 3.5)
      : 0
    uniforms.otherReady.value = readiness.current
    uniforms.aspect.value = size.width / size.height
    uniforms.travel.value = position
    uniforms.depthMeters.value = Math.max(
      0,
      -sampleJourney(position).elevationMeters,
    )
    uniforms.waterline.value = optics.waterline
    uniforms.cloud.value = optics.cloud
    uniforms.mist.value = optics.mist
    uniforms.reef.value = optics.reef
  })
  return (
    <mesh frustumCulled={false} renderOrder={0}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}
function Scene(props: SceneProps) {
  const [quality, setQuality] = useState(() =>
    window.innerWidth < 750 || window.devicePixelRatio > 1.5 ? 1 : 2,
  )
  const diving = useJourney((s) => s.position < 0)
  return (
    <Canvas
      className="webgl"
      dpr={
        quality === 2
          ? Math.min(window.devicePixelRatio, 1.35)
          : quality === 1
            ? 1
            : 0.72
      }
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      fallback={null}
    >
      <PerformanceMonitor
        ms={600}
        iterations={5}
        bounds={() => [23, 50]}
        onDecline={() =>
          quality === 0 ? props.onUnavailable() : setQuality(quality - 1)
        }
        onFallback={() => setQuality(0)}
      />
      <Landscape {...props} />
      {diving && props.destination && <FishSchool dense={quality > 0} />}
    </Canvas>
  )
}

// Travel updates uniforms on the render loop without reconciling the canvas.
export default memo(Scene)
