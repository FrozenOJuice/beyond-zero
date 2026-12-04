import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import type { Flight } from './motion'
import {
  anglerPass,
  heightAt,
  laneX,
  laneY,
  laneZ,
  stationAtDepth,
  ease,
} from './transect'
import { floorHeight } from './bathymetry'
import { seedStream, seabed, whaleFall } from './benthos'
import { attenuateInWater } from './waterVisibility'
import { amphipod, angler, jelly, squid, siphonophore } from './specimens'
import { school } from './shoal'
import { useObservation } from '../discovery/observation'
import { sampleMigration } from '../discovery/oceanModels'
import basaltUrl from './assets/trench-basalt.webp'
import siltUrl from './assets/trench-silt.webp'

function marineSnow() {
  const rand = seedStream(7351),
    pos = [],
    size = []
  for (let i = 0; i < 3200; i++) {
    pos.push(rand() * 60, rand() * 60, rand() * 60)
    size.push(rand())
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('grain', new T.Float32BufferAttribute(size, 1))
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      exposure: { value: 0 },
      lamp: { value: 0 },
      strength: { value: 0 },
      pixels: { value: 1 },
    },
    vertexShader: `attribute float grain;uniform float time,pixels;varying float distanceToEye,scatter;void main(){
      vec3 p=position+vec3(.24*sin(time*.17+position.z)+time*.067,-time*(.08+.13*grain),.3*cos(position.y+time*.12));
      vec3 delta=mod(p-cameraPosition+30.,60.)-30.;
      vec4 mv=viewMatrix*vec4(cameraPosition+delta,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(pixels*(.012+.022*grain+.045*pow(grain,8.))/max(.4,-mv.z),1.1,4.4);
      distanceToEye=length(delta);scatter=grain;
    }`,
    fragmentShader: `uniform float exposure,lamp,strength;varying float distanceToEye,scatter;void main(){
      vec2 uv=gl_PointCoord-.5;float soft=max(0.,1.-3.6*dot(uv,uv));
      float alpha=soft*strength*(.29+.48*scatter)*smoothstep(.25,1.6,distanceToEye)*(1.-smoothstep(12.,29.,distanceToEye));
      gl_FragColor=vec4(mix(vec3(.22,.45,.56),vec3(.76,.82,.76),lamp),alpha*(lamp+exposure));
    }`,
  })
  const points = new T.Points(g, mat)
  points.frustumCulled = false
  return points
}

function habitat(
  shelf: T.Texture,
  loader: T.TextureLoader,
  failed: () => void,
) {
  const group = new T.Group(),
    clock = { value: 0 },
    random = seedStream(6923)
  const map = loader.load(siltUrl)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  const stone = loader.load(basaltUrl)
  stone.colorSpace = T.SRGBColorSpace
  stone.wrapS = stone.wrapT = T.RepeatWrapping
  const bottom = seabed(map, stone, shelf, failed),
    snow = marineSnow()
  let fall: ReturnType<typeof whaleFall> | undefined
  group.add(bottom.group, snow)
  bottom.group.traverse((o) => {
    if (o instanceof T.Mesh) attenuateInWater(o.material)
  })
  const animals: {
    mesh: T.Group
    x: number
    y: number
    z: number
    seed: number
    size: number
    kind: string
  }[] = []
  function place(
    template: T.Group,
    s: number,
    dx: number,
    dy: number,
    dz: number,
    size: number,
    kind: string,
  ) {
    const mesh = template.clone(),
      x = laneX(s) + dx,
      z = laneZ(s) + dz,
      y = kind === 'amphipod' ? floorHeight(x, z) + 0.05 : laneY(s) + dy
    mesh.position.set(x, y, z)
    mesh.scale.setScalar(size)
    group.add(mesh)
    mesh.traverse((o) => {
      if (o instanceof T.Mesh) attenuateInWater(o.material)
    })
    animals.push({ mesh, x, y, z, size, kind, seed: random() * 6.28 })
  }
  function* populate() {
    const colony = siphonophore(clock)
    place(colony, stationAtDepth(870), -1.9, 0.2, -5.3, 1, 'drifter')
    place(colony, stationAtDepth(1660), 11, 2.1, 3.4, 0.9, 'drifter')
    yield
    const bell = jelly(clock)
    for (const [d, x, y, z, scale] of [
      [525, -3.2, 1.5, -6, 0.84],
      [595, 1.0, 0.15, -9.5, 1.13],
      [610, -7.8, 3.8, 4, 0.74],
      [695, 4.4, -0.6, -7, 0.77],
      [780, -8, -3.2, 2, 1.1],
      [940, 3.7, 0.2, -8, 0.72],
      [1130, -4.3, 1, -7, 0.86],
    ] as const)
      place(bell, stationAtDepth(d), x, y, z, scale, 'bell')
    yield
    const lure = angler()
    for (const [d, x, y, z, scale] of [
      anglerPass,
      [1820, 9, 2.4, 4, 0.64],
      [2530, -8, -2.1, -6, 1],
      [3470, -2.7, 1.3, -7, 0.64],
    ] as const)
      place(lure, stationAtDepth(d), x, y, z, scale, 'angler')
    yield
    const mantle = squid(clock)
    for (const [d, x, y, z, scale] of [
      [1550, -8, -1.7, -14, 0.62],
      [2180, 0.95, 0.9, -11.3, 1.05],
      [2860, 8.4, 4, 5, 0.88],
      [3680, -7.1, -3, -5, 0.69],
    ] as const)
      place(mantle, stationAtDepth(d), x, y, z, scale, 'squid')
    yield
    const scavenger = amphipod()
    for (let i = 0; i < 45; i++) {
      const s =
        i < 16
          ? stationAtDepth(4500) + (random() - 0.4) * 1.9
          : 72 + random() * 11
      place(
        scavenger,
        s,
        (random() - 0.48) * 12,
        0,
        -7 * random(),
        0.1 + 0.1 * random(),
        'amphipod',
      )
    }

    yield
    fall = whaleFall(map)
    fall.remains.traverse((o) => {
      if (o instanceof T.Mesh) attenuateInWater(o.material)
    })
    group.add(fall.remains)
  }

  const fish = school(false, 144, clock)
  fish.material.color.set('#718693')
  const photophores = new T.InstancedMesh(
    new T.SphereGeometry(0.014, 5, 4),
    new T.MeshBasicMaterial({ color: '#85c8c7' }),
    fish.count * 3,
  )
  photophores.frustumCulled = false
  attenuateInWater(fish.material)
  attenuateInWater(photophores.material)
  group.add(fish, photophores)
  const body = new T.Object3D(),
    bulb = new T.Object3D(),
    site = new T.Vector3()
  const schoolStations = [230, 375, 600, 810].map(stationAtDepth)
  let cohort = schoolStations[2]!
  function update(f: Flight, camera: T.Camera, pixels: number, dt: number) {
    const t = f.time,
      d = -heightAt(f.q),
      observation = useObservation.getState()
    bottom.track(camera.position.x, camera.position.z)
    clock.value = t
    fall?.stage(
      observation.id === 'whale-fall' ? Math.round(observation.value) : 2,
    )
    const localDaylight = (1 - ease(650, 1000, d)) * Math.exp(-d / 600)
    const media = snow.material.uniforms
    media.time!.value = t
    media.pixels!.value = pixels
    media.exposure!.value = localDaylight
    media.lamp!.value = f.surveyLight ? ease(150, 680, d) : 0
    media.strength!.value =
      ease(16, 100, d) *
      (0.48 +
        0.5 * Math.exp(-(((d - 650) / 830) ** 2)) +
        0.28 * ease(6100, 10000, d))
    for (const a of animals) {
      const m = a.mesh
      m.visible = camera.position.distanceToSquared(m.position) < 95 * 95
      if (!m.visible) continue
      const phase = t * 0.32 + a.seed
      if (a.kind === 'amphipod') {
        const x = a.x + 0.09 * Math.sin(phase),
          z = a.z + 0.055 * Math.cos(phase)
        m.position.set(x, floorHeight(x, z) + 0.025, z)
        m.rotation.y = a.seed + 0.18 * Math.sin(phase)
      } else {
        m.position.set(
          a.x + Math.sin(phase * 0.5) * 0.5,
          a.y + Math.sin(phase * 0.83) * 0.33,
          a.z + Math.cos(phase * 0.46) * 0.42,
        )
        m.rotation.set(
          0.065 * Math.sin(phase),
          a.seed + 0.25 * Math.sin(phase * 0.37),
          0.1 * Math.sin(phase * 0.64),
        )
        if (a.kind === 'bell')
          m.scale.set(
            a.size * (1 + 0.08 * Math.sin(t * 1.5 + a.seed)),
            a.size * (1 - 0.12 * Math.sin(t * 1.5 + a.seed)),
            a.size * (1 + 0.08 * Math.sin(t * 1.5 + a.seed)),
          )
      }
    }
    fish.visible = photophores.visible = d < 1550
    if (!fish.visible) return
    const targetStation =
      observation.id === 'night-migration'
        ? stationAtDepth(sampleMigration(observation.value).depthMeters)
        : schoolStations[2]!
    cohort +=
      (targetStation - cohort) * (f.reduced ? 1 : -Math.expm1(-2.2 * dt))
    for (let i = 0; i < fish.count; i++) {
      const k = Math.floor(i / 36),
        j = i % 36,
        s = k === 2 ? cohort : schoolStations[k]!,
        phase = t * 0.23 + k * 1.58 + j * 0.098
      const dx = 3.9 * Math.sin(phase) + 2.8 * Math.sin(i * 23.85),
        dy = 0.9 * Math.sin(j * 8.17) + 0.51 * Math.cos(phase),
        dz = 2.1 * Math.cos(phase) + 0.21 * j
      body.position.set(
        laneX(s) + dx + 7 * Math.sin(k * 2.5),
        laneY(s) + dy - 1.35 + 2.8 * Math.sin(k * 1.8),
        laneZ(s) - 8 - dz + 8 * Math.sin(k * 1.4),
      )
      body.rotation.set(
        0,
        Math.atan2(-2.1 * Math.sin(phase), 3.9 * Math.cos(phase)),
        0.045 * Math.sin(phase),
      )
      body.scale
        .set(0.49, 0.36, 0.45)
        .multiplyScalar(0.77 + 0.19 * Math.sin(i * 4.63))
      body.updateMatrix()
      fish.setMatrixAt(i, body.matrix)
      for (let j = 0; j < 3; j++) {
        site.set(-0.16 + 0.13 * j, -0.095, 0.066).applyMatrix4(body.matrix)
        bulb.position.copy(site)
        bulb.scale.setScalar(0.55 + 0.4 * Math.sin(i * 12) ** 2)
        bulb.updateMatrix()
        photophores.setMatrixAt(i * 3 + j, bulb.matrix)
      }
    }
    fish.instanceMatrix.needsUpdate =
      photophores.instanceMatrix.needsUpdate = true
  }
  function dispose() {
    bottom.stop()
    const geometries = new Set<T.BufferGeometry>(),
      materials = new Set<T.Material>()
    group.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Points) {
        geometries.add(o.geometry)
        for (const m of Array.isArray(o.material) ? o.material : [o.material])
          materials.add(m)
        if (o instanceof T.InstancedMesh) o.dispose()
      }
    })
    geometries.forEach((g) => g.dispose())
    materials.forEach((m) => m.dispose())
    map.dispose()
    stone.dispose()
  }
  return { group, update, dispose, populate }
}
export default function DeepWater({
  flight,
  shelf,
  failed,
}: {
  flight: Flight
  shelf: T.Texture
  failed: () => void
}) {
  const root = useMemo(() => new T.Group(), [])
  const active = useRef<ReturnType<typeof habitat> | null>(null)
  const { gl, camera, scene } = useThree()
  useEffect(() => {
    const manager = new T.LoadingManager(undefined, undefined, failed)
    let frame = requestAnimationFrame(() => {
      const deep = habitat(shelf, new T.TextureLoader(manager), failed)
      root.add(deep.group)
      active.current = deep
      const habitats = deep.populate()
      function loadNext() {
        if (!habitats.next().done) {
          frame = requestAnimationFrame(loadNext)
          return
        }
        void gl.compileAsync(deep.group, camera, scene).catch(() => {})
      }
      frame = requestAnimationFrame(loadNext)
    })
    return () => {
      manager.onError = () => {}
      cancelAnimationFrame(frame)
      if (active.current) {
        root.remove(active.current.group)
        active.current.dispose()
        active.current = null
      }
    }
  }, [root, gl, camera, scene, shelf, failed])
  useFrame(({ camera, size, gl }, dt) =>
    active.current?.update(
      flight,
      camera,
      size.height * gl.getPixelRatio(),
      dt,
    ),
  )
  return <primitive object={root} />
}
