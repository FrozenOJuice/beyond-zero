import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  Texture,
  LinearFilter,
  SRGBColorSpace,
  ShaderMaterial,
  Vector2,
} from 'three'
import { useJourney } from '../journey/store'
import { useObservation } from '../discovery/observation'
import { sampleMigration } from '../discovery/oceanModels'
import { cameraDrift } from './camera'
import { stationVisibility } from './deepWater'
import type { Environment } from '../environments/registry'
import vertex from './shaders/landscape.vert?raw'
import fragment from './shaders/deep.frag?raw'

export function DeepPlate({
  env,
  image,
  lamp,
}: {
  env: Environment
  image: HTMLImageElement
  lamp: boolean
}) {
  const ready = useRef(0)
  const shader = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      plate: { value: null as Texture | null },
      previousPlate: { value: null as Texture | null },
      change: { value: 1 },
      aspect: { value: 1 },
      sourceRatio: { value: 1.777 },
      focus: { value: env.focus! },
      station: { value: -env.anchor },
      offset: { value: 0 },
      eye: { value: new Vector2() },
      time: { value: 0 },
      opacity: { value: 0 },
      daylight: { value: 1 },
      lamp: { value: 0 },
    }),
    [env],
  )
  useLayoutEffect(() => {
    if (shader.current) shader.current.uniforms = uniforms
  }, [uniforms])
  useLayoutEffect(() => {
    const tex = new Texture(image)
    tex.colorSpace = SRGBColorSpace
    tex.needsUpdate = true
    tex.generateMipmaps = false
    tex.minFilter = LinearFilter
    uniforms.previousPlate.value?.dispose()
    uniforms.previousPlate.value = uniforms.plate.value
    uniforms.change.value = uniforms.plate.value ? 0 : 1
    uniforms.plate.value = tex
    uniforms.sourceRatio.value = image.naturalWidth / image.naturalHeight
  }, [image, uniforms])
  useEffect(
    () => () => {
      uniforms.plate.value?.dispose()
      uniforms.previousPlate.value?.dispose()
      uniforms.plate.value = null
      uniforms.previousPlate.value = null
    },
    [uniforms],
  )
  useFrame(({ size, pointer }, dt) => {
    const p = useJourney.getState().position
    const t = (uniforms.time.value += Math.min(dt, 0.1))
    const drift = cameraDrift(t, p)
    uniforms.eye.value.set(
      drift.x * 0.27 + pointer.x * 0.003,
      Math.sin(t * 0.14) * 0.003 + pointer.y * 0.002,
    )
    uniforms.aspect.value = size.width / size.height
    const observation = useObservation.getState()
    const light =
      observation.id === 'night-migration'
        ? sampleMigration(observation.value).dayFraction
        : 1
    uniforms.daylight.value +=
      (light - uniforms.daylight.value) * (1 - Math.exp(-dt * 2.5))
    uniforms.offset.value = p - env.anchor
    ready.current = Math.min(1, ready.current + dt * 2.8)
    uniforms.opacity.value = stationVisibility(p, env.anchor) * ready.current
    if (uniforms.previousPlate.value) {
      uniforms.change.value = Math.min(1, uniforms.change.value + dt * 1.8)
      if (uniforms.change.value === 1) {
        uniforms.previousPlate.value.dispose()
        uniforms.previousPlate.value = null
      }
    }
    uniforms.lamp.value +=
      (Number(lamp) - uniforms.lamp.value) * (1 - Math.exp(-dt * 4))
  })
  return (
    <mesh frustumCulled={false} renderOrder={8 - env.anchor}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={shader}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}
