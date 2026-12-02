import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor.js'
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  SRGBColorSpace,
  Texture,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector3,
} from 'three'
import { useJourney } from '../journey/store'
import { sampleJourney } from '../journey/model'
import { opticalFrame } from './optics'
import { spaceEnvironments } from '../environments/space'
import { WorldPortrait } from './WorldPortrait'
import type { Sightline } from './worldFrame'
import { OrbitSatellite } from './OrbitSatellite'
import { SkyStructure } from './SkyStructure'
import { PassageSky } from './PassageSky'
import { structures, structureWeight } from './galaxyDistribution'
import { SpacePlate } from './SpacePlate'
import { TransitWater } from './TransitWater'
import { DeepPlate } from './DeepPlate'
import { oceanStops } from './deepWater'
import { WaterColumn } from './WaterColumn'
import { cameraDrift } from './camera'
import { cloudNoise } from './cloudNoise'
import { useObservation } from '../discovery/observation'
import { sampleLight, sampleWind } from '../discovery/studies'
import { FishSchool } from './FishSchool'
import vertex from './shaders/landscape.vert?raw'
import fragment from './shaders/landscape.frag?raw'

interface SceneProps {
  sight: Sightline
  worldImage?: HTMLImageElement
  ringImage?: HTMLImageElement
  web: boolean
  skyPlates: ReadonlyMap<string, HTMLImageElement>
  plates: ReadonlyMap<string, HTMLImageElement>
  abyssStage?: HTMLImageElement
  lamp: boolean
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
function Landscape({ sea, destination }: SceneProps) {
  const gl = useThree((s) => s.gl)
  const pointer = useRef(new Vector2())
  const look = useRef(new Vector2())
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
      relief: { value: null as Texture | null },
      reliefReady: { value: 0 },
      vapor: { value: null as Texture | null },
      eye: { value: new Vector2() },
      roll: { value: 0 },
      wind: { value: 0.34 },
      sounding: { value: -1 },
      spectrum: { value: new Vector3(1, 1, 1) },
      lightProbe: { value: 0 },
      depthMeters: { value: 0 },
      departure: { value: 0 },
      upperClimb: { value: 0 },
      travel: { value: 0 },
      waterline: { value: 0 },
      cloud: { value: 0 },
      reef: { value: 0 },
      otherReady: { value: 0 },
    }),
    [],
  )
  useLayoutEffect(() => {
    if (material.current) material.current.uniforms = uniforms
  }, [uniforms])
  useEffect(() => {
    const view = gl.domElement.closest('.viewport')
    if (!view) return
    const move = (event: Event) => {
      const e = event as PointerEvent
      if (e.pointerType !== 'mouse') return
      const box = view.getBoundingClientRect()
      pointer.current.set(
        (e.clientX - box.left) / box.width - 0.5,
        0.5 - (e.clientY - box.top) / box.height,
      )
    }
    const reset = () => {
      pointer.current.set(0, 0)
    }
    view.addEventListener('pointermove', move)
    view.addEventListener('pointerleave', reset)
    return () => {
      view.removeEventListener('pointermove', move)
      view.removeEventListener('pointerleave', reset)
    }
  }, [gl])
  useLayoutEffect(() => {
    const texture = cloudNoise()
    uniforms.vapor.value = texture
    return () => texture.dispose()
  }, [uniforms])
  useEffect(() => {
    uniforms.reliefReady.value = 0
    if (!destination) return
    let current = true
    const source = useJourney.getState().position < 0 ? 'reef' : 'cloud'
    const texture = new TextureLoader().load(
      '/media/' + source + '-depth.webp',
      (map) => {
        if (current) {
          uniforms.relief.value = map
          uniforms.reliefReady.value = 1
        }
      },
    )
    return () => {
      current = false
      uniforms.reliefReady.value = 0
      uniforms.relief.value = null
      texture.dispose()
    }
  }, [destination, uniforms])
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
    const drift = cameraDrift(uniforms.time.value, Math.max(-1, position))
    look.current.lerp(pointer.current, 1 - Math.exp(-dt * 3))
    uniforms.eye.value.set(
      drift.x + 0.023 * look.current.x,
      drift.y + 0.013 * look.current.y,
    )
    uniforms.roll.value = drift.roll
    const obs = useObservation.getState()
    uniforms.wind.value =
      obs.id === 'wind-and-swell' ? sampleWind(obs.value).chopStrength : 0.34
    uniforms.sounding.value = obs.id === 'weather-layer' ? obs.value / 3000 : -1
    uniforms.lightProbe.value = obs.id === 'fading-light' ? 1 : 0
    if (obs.id === 'fading-light') {
      const { bands } = sampleLight(obs.value)
      uniforms.spectrum.value.set(
        bands[0]!.transmission,
        bands[1]!.transmission,
        bands[2]!.transmission,
      )
    }
    uniforms.departure.value = Math.min(1, Math.max(0, (-position - 1) / 0.85))
    uniforms.upperClimb.value = Math.min(1, Math.max(0, position - 1))
    uniforms.travel.value = Math.max(-1, Math.min(1, position))
    uniforms.depthMeters.value = Math.max(
      0,
      -sampleJourney(Math.max(-1, position)).elevationMeters,
    )
    uniforms.waterline.value = optics.waterline
    uniforms.cloud.value = optics.cloud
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
function ContextEvents({ onUnavailable }: { onUnavailable: () => void }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const canvas = gl.domElement
    const lost = (event: Event) => {
      event.preventDefault()
      onUnavailable()
    }
    canvas.addEventListener('webglcontextlost', lost)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [gl, onUnavailable])
  return null
}
function Scene(props: SceneProps) {
  const [quality, setQuality] = useState(() =>
    window.innerWidth < 750 || window.devicePixelRatio > 1.5 ? 2 : 3,
  )
  const visiblePlates = useJourney((s) =>
    oceanStops.reduce(
      (mask, env, i) =>
        Math.abs(s.position - env.anchor) < 0.96 ? mask | (1 << i) : mask,
      0,
    ),
  )
  const visibleSky = useJourney((s) =>
    spaceEnvironments.reduce(
      (mask, env, i) =>
        Math.abs(s.position - env.anchor) < 1 ? mask | (1 << i) : mask,
      0,
    ),
  )
  const beyond = useJourney(
    (s) => (s.position > 4.1 && s.position < 4.9) || s.position > 5.001,
  )
  const structureMask = useJourney((s) =>
    structures.reduce(
      (mask, kind, i) =>
        structureWeight(kind, s.position, props.web) > 0.0001
          ? mask | (1 << i)
          : mask,
      0,
    ),
  )
  const orbiting = useJourney((s) => Math.abs(s.position - 3) < 0.53)
  const inOcean = useJourney((s) => s.position < -1)
  const shallow = useJourney((s) => s.position > -1.98 && s.position < 1.99)
  const diving = useJourney((s) => s.position < 0)
  return (
    <Canvas
      className="webgl"
      dpr={
        quality === 3
          ? Math.min(window.devicePixelRatio, 1.35)
          : [0.44, 0.7, 1][quality]!
      }
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      onCreated={({ gl }) => {
        // Synchronous program diagnostics stall a cold pass on Metal. Development
        // retains compiler diagnostics; production tests sample the drawn pixels.
        gl.debug.checkShaderErrors = import.meta.env.DEV
        // CPU rasterizers can take seconds on the first full-size optical frame.
        const context = gl.getContext()
        const info = context.getExtension('WEBGL_debug_renderer_info')
        if (
          info &&
          /swiftshader|llvmpipe|software rasterizer/i.test(
            String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)),
          )
        )
          setQuality(0)
      }}
      fallback={null}
    >
      <ContextEvents onUnavailable={props.onUnavailable} />
      <PerformanceMonitor
        ms={600}
        iterations={quality === 0 ? 9 : 5}
        bounds={() => [quality === 0 ? 13 : 23, 50]}
        onDecline={() =>
          quality === 0 ? props.onUnavailable() : setQuality(quality - 1)
        }
      />
      <color attach="background" args={['#041222']} />
      {shallow && <Landscape {...props} />}
      {inOcean && <TransitWater />}
      {orbiting && <OrbitSatellite />}
      {beyond && <PassageSky web={props.web} />}
      {structures.map((kind, i) =>
        structureMask & (1 << i) ? (
          <SkyStructure
            key={kind}
            kind={kind}
            web={props.web}
            dense={quality >= 2}
          />
        ) : null,
      )}
      {props.worldImage && (
        <WorldPortrait
          image={props.worldImage}
          orbit={props.skyPlates.get('/media/earth-orbit.webp')}
          ring={props.ringImage}
          sight={props.sight}
        />
      )}
      {spaceEnvironments.map((env, i) => {
        if (!(visibleSky & (1 << i))) return null
        const image = props.skyPlates.get(env.image)
        return image ? (
          <SpacePlate key={env.id} env={env} image={image} />
        ) : null
      })}
      {oceanStops.map((env, i) => {
        if (!(visiblePlates & (1 << i))) return null
        const img =
          (env.id === 'abyss' && props.abyssStage) ||
          props.plates.get(env.image)
        return img ? (
          <DeepPlate key={env.id} env={env} image={img} lamp={props.lamp} />
        ) : null
      })}
      {diving && (
        <>
          {shallow && props.destination && <FishSchool dense={quality >= 2} />}
          <WaterColumn dense={quality >= 2} lamp={props.lamp} />
        </>
      )}
    </Canvas>
  )
}

// Travel updates uniforms on the render loop without reconciling the canvas.
export default memo(Scene)
