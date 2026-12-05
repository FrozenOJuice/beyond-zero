import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as T from 'three'
import { useObservation } from '../discovery/observation'
import orbital from '../sky/orbital.frag?raw'
import { viewpoint } from '../sky/route'
import worldFragment from './world.frag?raw'
import spectrumFrag from './spectrum.frag?raw'
import cloudFrag from './clouds.frag?raw'
import windUrl from './assets/wind-detail.png'
import soilUrl from './assets/reef-substrate.webp'
import eddiesUrl from './assets/cloud-eddies.png'
import bankUrl from './assets/marine-bank.png'

import { Reef } from './Reef'
import { floorHeight } from './bathymetry'
import { ease, laneX, laneY, laneZ } from './transect'
import { relativeDaylight } from '../discovery/oceanModels'
import { heightAt, type Flight } from './motion'
import { lazyGraphics } from './graphicsModule'

const DeepWater = lazyGraphics(() => import('./DeepWater'))

const frag = worldFragment.replace('#include <orbital_sky>', orbital)
const Cosmos = lazyGraphics(() => import('../sky/Cosmos'))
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
      activity: { value: 0.35 },
      travel: { value: 0 },
      geoEye: { value: new T.Vector3() },
      continents: { value: null as T.Texture | null },
      weatherMap: { value: null as T.Texture | null },
      regionalMap: { value: null as T.Texture | null },
      regionalReady: { value: 0 },
      nightMap: { value: null as T.Texture | null },
      clock: { value: 0 },
      oceanDepth: { value: 0 },
      survey: { value: 0 },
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
  const target = useMemo(
    () => new T.WebGLRenderTarget(1, 1, { colorSpace: T.SRGBColorSpace }),
    [],
  )
  useEffect(() => () => target.dispose(), [target])
  const material = useRef<T.ShaderMaterial>(null)
  const clouds = useMemo(() => {
    const manager = new T.LoadingManager()
    const loader = new T.TextureLoader(manager)
    const shelf = loader.load(soilUrl)
    shelf.colorSpace = T.SRGBColorSpace
    shelf.wrapS = shelf.wrapT = T.RepeatWrapping
    shelf.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
    const wind = loader.load(windUrl)
    wind.wrapS = wind.wrapT = T.RepeatWrapping
    wind.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
    const eddies = loader.load(eddiesUrl)
    eddies.flipY = false
    eddies.generateMipmaps = false
    eddies.minFilter = eddies.magFilter = T.LinearFilter
    const bank = loader.load(bankUrl)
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
      manager,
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
  useEffect(() => {
    clouds.manager.onError = failed
    return () => {
      clouds.manager.onError = () => {}
      clouds.shelf.dispose()
      clouds.spectrum.dispose()
      clouds.waves.dispose()
      clouds.wind.dispose()
      clouds.eddies.dispose()
      clouds.bank.dispose()
      clouds.shader.dispose()
      clouds.quad.geometry.dispose()
      clouds.buffer.dispose()
    }
  }, [clouds, failed])
  const [skyLoaded, setSkyLoaded] = useState(false)
  const earth = useRef<{
    day: T.Texture
    weather: T.Texture
    region: T.Texture
    night: T.Texture
  } | null>(null)
  useEffect(() => {
    if (!skyLoaded) return
    const manager = new T.LoadingManager(undefined, undefined, failed)
    const loader = new T.TextureLoader(manager)
    const maps = {
      day: loader.load('/media/worlds/earth-orbit.webp'),
      weather: loader.load('/media/worlds/earth-clouds.webp'),
      region: loader.load('/media/worlds/coral-sea.webp'),
      night: loader.load('/media/worlds/earth-night.webp'),
    }
    const anisotropy = gl.capabilities.getMaxAnisotropy()
    for (const map of Object.values(maps)) {
      map.wrapS = T.RepeatWrapping
      map.anisotropy = Math.min(
        map === maps.day || map === maps.region ? 8 : 4,
        anisotropy,
      )
    }
    earth.current = maps
    return () => {
      manager.onError = () => {}
      Object.values(maps).forEach((map) => map.dispose())
      earth.current = null
    }
  }, [skyLoaded, gl, failed])
  const [deepLoaded, setDeepLoaded] = useState(false),
    [reefLoaded, setReefLoaded] = useState(true)
  const lighting = useMemo(() => {
    const sky = new T.HemisphereLight('#d7f9f2', '#475e66', 1.56),
      sun = new T.DirectionalLight('#fff0d6', 2.1)
    sun.position.set(5, 12, -5)
    const lamp = new T.SpotLight('#e7e8da', 0, 115, 1.04, 0.92, 1.22)
    const bounce = new T.PointLight('#8cbbcf', 0, 78, 1.1)
    const fog = new T.FogExp2('#19525a', 0.044),
      reefWater = fog.color.clone(),
      dark = new T.Color()
    return {
      sky,
      sun,
      lamp,
      bounce,
      fog,
      reefWater,
      dark,
      aim: new T.Vector3(),
    }
  }, [])
  const timing = useRef({ seconds: 0, frames: 0, fast: 0, tier: 1 })
  useFrame(({ gl, camera, scene, size }) => {
    if (camera.position.y > -1.2 && f.q < 18) {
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
    if (camera.position.y > -1.2 && f.q < 18) {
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
    const h = heightAt(Math.min(f.q, 18)),
      d = Math.max(0, -h),
      t = f.time,
      s = Math.max(0, -f.q - 10)
    const z = s > 0 ? laneZ(s) : Math.min(0, h) * 0.49
    const x =
      s > 0
        ? laneX(s) + (1 - ease(0, 2, s)) * (0.065 * heightAt(-10) - laneX(0))
        : Math.min(0, h) * 0.065
    camera.position.set(
      x + 0.18 * Math.sin(t * 0.19),
      Math.max(floorHeight(x, z) + 1.6, s > 0 ? laneY(s) : h) +
        0.065 * Math.sin(t * 0.85),
      z,
    )
    if (!skyLoaded && f.q > 9.5) setSkyLoaded(true)
    if (skyLoaded && f.q < 2) setSkyLoaded(false)
    if (!deepLoaded && f.q < -0.35) setDeepLoaded(true)
    if (deepLoaded && f.q > 0.25) setDeepLoaded(false)
    if (reefLoaded && z < -145) setReefLoaded(false)
    if (!reefLoaded && z > -112) setReefLoaded(true)
    const solar =
      d < 14
        ? 1
        : Math.pow(relativeDaylight(d - 14), 0.21) * (1 - ease(800, 1000, d))
    const survey = f.surveyLight ? ease(145, 670, d) : 0
    const { sky, sun, lamp, bounce, fog, reefWater, dark, aim } = lighting
    sky.intensity = 1.56 * solar
    sun.intensity = 2.1 * solar
    lamp.position.copy(camera.position)
    lamp.position.y += 1.1
    lamp.position.x -= 1.45
    aim
      .set(
        Math.sin(f.heading) * Math.cos(f.tilt),
        Math.sin(f.tilt) - 0.17,
        -Math.cos(f.heading) * Math.cos(f.tilt),
      )
      .normalize()
    lamp.target.position.copy(camera.position).addScaledVector(aim, 12)
    lamp.intensity = survey * 88
    bounce.position.copy(camera.position)
    bounce.position.y += 0.8
    const ridge = ease(850, 1150, d) * (1 - ease(3700, 4100, d))
    bounce.position.x += 2.8 - 5.8 * ridge
    bounce.intensity = survey * (26 + 18 * ridge)
    const fade = ease(12, 125, d),
      day = (1 - ease(660, 1000, d)) * Math.exp(-Math.max(0, d - 32) / 570)
    dark.setRGB(
      0.003 + 0.035 * day + 0.012 * survey,
      0.006 + 0.15 * day + 0.02 * survey,
      0.009 + 0.24 * day + 0.024 * survey,
      T.SRGBColorSpace,
    )
    fog.color.copy(reefWater).lerp(dark, fade)
    fog.density = 0.044 + fade * (-0.025 + 0.006 * ease(4800, 10000, d))
    camera.rotation.order = 'YXZ'
    camera.rotation.set(f.tilt, -f.heading, 0)
    if (!material.current) return
    const live = material.current.uniforms as typeof u
    live.shelfAlbedo.value = clouds.shelf
    live.waveField.value = clouds.waves.texture
    live.windDetail.value = clouds.wind
    live.cloudLayer.value = clouds.buffer.texture
    live.habitat.value = target.texture
    const observation = useObservation.getState()
    live.activity.value =
      observation.id === 'polar-light' ? observation.value / 100 : 0.35
    live.travel.value = f.q
    live.continents.value = earth.current?.day ?? null
    live.regionalMap.value = earth.current?.region ?? null
    live.regionalReady.value = earth.current?.region.image ? 1 : 0
    live.weatherMap.value = earth.current?.weather ?? null
    live.nightMap.value = earth.current?.night ?? null
    if (f.q > 6) {
      const pos = viewpoint(f.q, f.time)
      live.geoEye.value.set(pos.x, pos.y, pos.z)
    }
    live.eye.value.copy(camera.position)
    live.tilt.value = f.tilt
    live.heading.value = f.heading
    live.aspect.value = size.width / size.height
    live.oceanDepth.value = d
    live.survey.value = survey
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
      {skyLoaded && (
        <Suspense fallback={null}>
          <Cosmos flight={f} />
        </Suspense>
      )}
      {createPortal(
        <>
          <primitive object={lighting.fog} attach="fog" />
          <primitive object={lighting.sky} />
          <primitive object={lighting.sun} />
          <primitive object={lighting.lamp} />
          <primitive object={lighting.lamp.target} />
          <primitive object={lighting.bounce} />
          <Reef flight={f} substrate={clouds.shelf} active={reefLoaded} />
          {deepLoaded && (
            <Suspense fallback={null}>
              <DeepWater flight={f} shelf={clouds.shelf} failed={failed} />
            </Suspense>
          )}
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
