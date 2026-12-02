import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  Texture,
  SRGBColorSpace,
  LinearFilter,
  Vector2,
  Vector4,
  ShaderMaterial,
  RepeatWrapping,
} from 'three'
import { useJourney } from '../journey/store'
import { useObservation } from '../discovery/observation'
import { worldFrame, type Sightline } from './worldFrame'
import vertex from './shaders/landscape.vert?raw'
import fragment from './shaders/world.frag?raw'

export function WorldPortrait({
  image,
  orbit,
  ring,
  sight,
}: {
  orbit?: HTMLImageElement
  image: HTMLImageElement
  ring?: HTMLImageElement
  sight: Sightline
}) {
  const shader = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      orbitImage: { value: null as Texture | null },
      transfer: { value: -1 },
      globe: { value: null as Texture | null },
      rings: { value: null as Texture | null },
      hasRings: { value: 0 },
      aspect: { value: 1 },
      body: { value: 0 },
      settings: { value: new Vector4() },
      clock: { value: 0 },
      center: { value: new Vector2() },
    }),
    [],
  )
  useLayoutEffect(() => {
    if (shader.current) shader.current.uniforms = uniforms
    const map = new Texture(image)
    map.colorSpace = SRGBColorSpace
    map.wrapS = RepeatWrapping
    map.minFilter = LinearFilter
    map.generateMipmaps = false
    map.needsUpdate = true
    uniforms.globe.value = map
    return () => map.dispose()
  }, [image, uniforms])
  useLayoutEffect(() => {
    if (!ring) {
      uniforms.hasRings.value = 0
      return
    }
    const map = new Texture(ring)
    map.colorSpace = SRGBColorSpace
    map.needsUpdate = true
    uniforms.rings.value = map
    uniforms.hasRings.value = 1
    return () => {
      map.dispose()
      uniforms.rings.value = null
    }
  }, [ring, uniforms])
  useLayoutEffect(() => {
    if (!orbit) return
    const map = new Texture(orbit)
    map.colorSpace = SRGBColorSpace
    map.minFilter = LinearFilter
    map.generateMipmaps = false
    map.needsUpdate = true
    uniforms.orbitImage.value = map
    return () => {
      map.dispose()
      uniforms.orbitImage.value = null
    }
  }, [orbit, uniforms])
  useFrame(({ size }, dt) => {
    const obs = useObservation.getState(),
      f = worldFrame(
        useJourney.getState().position,
        obs.id === 'planet-atlas' ? obs.value : null,
        sight,
      )
    if (!f) {
      uniforms.settings.value.w = 0
      return
    }
    uniforms.clock.value += Math.min(0.1, dt)
    const aspect = size.width / size.height,
      narrow = aspect < 0.84
    const transfer = f.transfer !== undefined
    uniforms.transfer.value = uniforms.orbitImage.value
      ? (f.transfer ?? -1)
      : -1
    uniforms.aspect.value = aspect
    uniforms.body.value = f.index
    uniforms.center.value.set(
      narrow && !transfer
        ? 0.51 + (f.atlas ? 0 : (f.x - 0.6) * 0.55)
        : narrow
          ? 0.51
          : f.x,
      narrow && !transfer ? (f.atlas ? 0.72 : 0.63) : f.y,
    )
    uniforms.settings.value.set(
      f.radius *
        (narrow && !transfer
          ? Math.min(0.8, aspect * (f.atlas ? 1.05 : 1.2))
          : 1),
      f.index === 6 ? -0.23 : 0.13,
      f.atlas ? 1 : 0,
      f.weight,
    )
  })
  return (
    <mesh frustumCulled={false} renderOrder={38}>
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
