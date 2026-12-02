import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  LinearFilter,
  SRGBColorSpace,
  Texture,
  Vector2,
  ShaderMaterial,
} from 'three'
import type { Environment } from '../environments/registry'
import { useJourney } from '../journey/store'
import { useObservation } from '../discovery/observation'
import { surfaceVisibility } from './galaxyDistribution'
import vertex from './shaders/landscape.vert?raw'
import fragment from './shaders/space.frag?raw'

export function SpacePlate({
  env,
  image,
}: {
  env: Environment
  image: HTMLImageElement
}) {
  const shader = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      plate: { value: null as Texture | null },
      sizeRatio: { value: new Vector2(1, 1) },
      focal: { value: env.focus ?? 0.6 },
      station: { value: env.anchor },
      offset: { value: 0 },
      time: { value: 0 },
      activity: { value: 0.35 },
      visibility: { value: 1 },
      ready: { value: 0 },
    }),
    [env],
  )
  useLayoutEffect(() => {
    if (shader.current) shader.current.uniforms = uniforms
    const tex = new Texture(image)
    tex.colorSpace = SRGBColorSpace
    tex.minFilter = LinearFilter
    tex.generateMipmaps = false
    tex.needsUpdate = true
    uniforms.plate.value = tex
    uniforms.ready.value = 0
    return () => {
      tex.dispose()
      uniforms.plate.value = null
    }
  }, [image, uniforms])
  useFrame(({ size }, dt) => {
    uniforms.offset.value = useJourney.getState().position - env.anchor
    uniforms.visibility.value = surfaceVisibility(
      env.anchor,
      useJourney.getState().position,
    )
    uniforms.sizeRatio.value.set(
      size.width / size.height,
      image.naturalWidth / image.naturalHeight,
    )
    uniforms.time.value += Math.min(0.08, dt)
    uniforms.ready.value = Math.min(1, uniforms.ready.value + dt * 4)
    const obs = useObservation.getState()
    uniforms.activity.value = obs.id === 'polar-light' ? obs.value / 100 : 0.35
  })
  return (
    <mesh frustumCulled={false} renderOrder={20 + env.anchor}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={shader}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  )
}
