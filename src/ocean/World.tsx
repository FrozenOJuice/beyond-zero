import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import frag from './world.frag?raw'
import spectrumFrag from './spectrum.frag?raw'
import cloudFrag from './clouds.frag?raw'
import windUrl from './assets/wind-detail.png'
import soilUrl from './assets/reef-substrate.webp'
import eddiesUrl from './assets/cloud-eddies.png'
import bankUrl from './assets/marine-bank.png'

import { Reef } from './Reef'
import { floorHeight } from './colonies'
import { heightAt, type Flight } from './motion'

const vertex =
  'varying vec2 screen;void main(){screen=position.xy;gl_Position=vec4(position.xy,.9999,1.);}'
function nativeScale(width: number, height: number) {
  return Math.min(
    window.devicePixelRatio,
    1.5,
    Math.sqrt(1_650_000 / Math.max(width * height, 1)),
  )
}
function Camera({ flight: f, failed }: { flight: Flight; failed: () => void }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const el = gl.domElement
    el.addEventListener('webglcontextlost', failed)
    return () => el.removeEventListener('webglcontextlost', failed)
  }, [gl, failed])
  const u = useMemo(
    () => ({
      clock: { value: 0 },
      eye: { value: new T.Vector3() },
      tilt: { value: 0 },
      heading: { value: 0 },
      aspect: { value: 1 },
      shelfAlbedo: { value: null as T.Texture | null },
      waveField: { value: null as T.Texture | null },
      windDetail: { value: null as T.Texture | null },
      cloudLayer: { value: null as T.Texture | null },
      habitat: { value: null as T.Texture | null },
    }),
    [],
  )
  const reefScene = useMemo(() => new T.Scene(), [])
  const target = useMemo(() => new T.WebGLRenderTarget(1, 1), [])
  useEffect(() => () => target.dispose(), [target])
  const material = useRef<T.ShaderMaterial>(null)
  const clouds = useMemo(() => {
    const shelf = new T.TextureLoader().load(soilUrl)
    shelf.colorSpace = T.SRGBColorSpace
    shelf.wrapS = shelf.wrapT = T.RepeatWrapping
    shelf.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
    const wind = new T.TextureLoader().load(windUrl)
    wind.wrapS = wind.wrapT = T.RepeatWrapping
    wind.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
    const eddies = new T.TextureLoader().load(eddiesUrl)
    eddies.flipY = false
    eddies.generateMipmaps = false
    eddies.minFilter = eddies.magFilter = T.LinearFilter
    const bank = new T.TextureLoader().load(bankUrl)
    bank.flipY = false
    bank.generateMipmaps = false
    bank.magFilter = bank.minFilter = T.LinearFilter
    const shader = new T.ShaderMaterial({
      uniforms: {
        ...u,
        eddies: { value: eddies },
        bank: { value: bank },
      },
      vertexShader: vertex,
      fragmentShader: cloudFrag,
      depthTest: false,
      depthWrite: false,
    })
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), shader)
    quad.frustumCulled = false
    const scene = new T.Scene()
    scene.add(quad)
    const buffer = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
    let seed = 1739
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const modes = Array.from({ length: 48 }, (_, i) => {
      const angle = (i % 4 === 0 ? 1.41 : 0.37) + (random() - 0.5) * 1.52
      const cycles = 1.5 + Math.pow(17, random())
      return new T.Vector4(
        Math.round(cycles * Math.cos(angle)),
        Math.round(cycles * Math.sin(angle)),
        0.032 + random() * 0.025,
        random() * Math.PI * 2,
      )
    })
    const spectrum = new T.ShaderMaterial({
      uniforms: { clock: u.clock, modes: { value: modes } },
      vertexShader: vertex,
      fragmentShader: spectrumFrag,
      depthTest: false,
      depthWrite: false,
    })
    const seaScene = new T.Scene()
    const surface = new T.Mesh(quad.geometry, spectrum)
    surface.frustumCulled = false
    seaScene.add(surface)
    const waves = new T.WebGLRenderTarget(192, 192, {
      depthBuffer: false,
      wrapS: T.RepeatWrapping,
      wrapT: T.RepeatWrapping,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    })
    return {
      wind,
      eddies,
      shader,
      quad,
      scene,
      buffer,
      shelf,
      bank,
      spectrum,
      seaScene,
      waves,
    }
  }, [gl, u])
  useEffect(
    () => () => {
      clouds.shelf.dispose()
      clouds.spectrum.dispose()
      clouds.waves.dispose()
      clouds.wind.dispose()
      clouds.eddies.dispose()
      clouds.bank.dispose()
      clouds.shader.dispose()
      clouds.quad.geometry.dispose()
      clouds.buffer.dispose()
    },
    [clouds],
  )
  const timing = useRef({ seconds: 0, frames: 0, fast: 0, tier: 1 })
  useFrame(({ gl, camera, scene, size }) => {
    if (camera.position.y > -1.2) {
      gl.setRenderTarget(clouds.waves)
      gl.render(clouds.seaScene, camera)
      gl.setRenderTarget(null)
    }
    if (camera.position.y < 35) {
      target.setSize(
        Math.max(1, Math.round(size.width * gl.getPixelRatio())),
        Math.max(1, Math.round(size.height * gl.getPixelRatio())),
      )
      gl.setRenderTarget(target)
      gl.setClearColor(0, 0)
      gl.render(reefScene, camera)
      gl.setRenderTarget(null)
    }
    if (camera.position.y > -1.2) {
      const buffer = clouds.buffer
      buffer.setSize(
        Math.max(1, Math.round(size.width * gl.getPixelRatio() * 0.52)),
        Math.max(1, Math.round(size.height * gl.getPixelRatio() * 0.52)),
      )
      gl.setRenderTarget(buffer)
      gl.render(clouds.scene, camera)
      gl.setRenderTarget(null)
    }
    gl.render(scene, camera)
  }, 1)
  useFrame(({ camera, size, setDpr }, dt) => {
    const h = heightAt(f.q),
      t = f.time,
      z = Math.min(0, h) * 0.49
    camera.position.set(
      0.18 * Math.sin(t * 0.19) + Math.min(0, h) * 0.065,
      Math.max(floorHeight(0, z) + 1.6, h) + 0.065 * Math.sin(t * 0.85),
      z,
    )
    camera.rotation.order = 'YXZ'
    camera.rotation.set(f.tilt, -f.heading, 0)
    if (!material.current) return
    const live = material.current.uniforms as typeof u
    live.shelfAlbedo.value = clouds.shelf
    live.waveField.value = clouds.waves.texture
    live.windDetail.value = clouds.wind
    live.cloudLayer.value = clouds.buffer.texture
    live.habitat.value = target.texture
    live.eye.value.copy(camera.position)
    live.tilt.value = f.tilt
    live.heading.value = f.heading
    live.aspect.value = size.width / size.height
    live.clock.value = t
    // ShaderMaterial in the portal owns separate uniform wrappers.
    u.eye.value.copy(camera.position)
    u.aspect.value = live.aspect.value
    u.heading.value = f.heading
    u.tilt.value = f.tilt
    u.clock.value = t
    const interval = timing.current
    if (dt <= 0 || document.hidden) return
    interval.seconds += Math.min(dt, 0.25)
    interval.frames++
    if (interval.seconds >= 1.2) {
      const average = interval.seconds / interval.frames
      interval.fast = average < 0.019 ? interval.fast + 1 : 0
      if (average > 0.029) interval.tier = Math.max(0.68, interval.tier - 0.12)
      else if (interval.fast >= 3) {
        interval.tier = Math.min(1, interval.tier + 0.12)
        interval.fast = 0
      }
      const desired = nativeScale(size.width, size.height) * interval.tier
      if (Math.abs(gl.getPixelRatio() - desired) > 0.015) setDpr(desired)
      interval.frames = 0
      interval.seconds = 0
    }
  })
  return (
    <>
      <mesh renderOrder={-100} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={material}
          depthTest={false}
          depthWrite={false}
          uniforms={u}
          vertexShader={vertex}
          fragmentShader={frag}
        />
      </mesh>
      {createPortal(
        <>
          <fogExp2 attach="fog" args={['#19525a', 0.044]} />
          <Reef flight={f} substrate={clouds.shelf} />
        </>,
        reefScene,
      )}
    </>
  )
}
export default function World({
  flight,
  failed,
}: {
  flight: Flight
  failed: () => void
}) {
  return (
    <Canvas
      camera={{ fov: 62.77, near: 0.025, far: 8000 }}
      dpr={nativeScale(window.innerWidth, window.innerHeight)}
      gl={{ antialias: false, alpha: false }}
    >
      <Camera flight={flight} failed={failed} />
    </Canvas>
  )
}
