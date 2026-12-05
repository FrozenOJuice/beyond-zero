import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { encounterCenter, planets, viewpoint } from './route'
import { makeStructure, type Structure } from '../render/galaxyDistribution'
import type { Flight } from '../ocean/motion'
import lunarFragment from './lunar.frag?raw'
import nebulaFragment from './nebula.frag?raw'

// Average sRGB colours sampled from the local albedo maps. Distant bodies
// retain their phase and colour while their full maps are deferred or offline.
const distantAlbedo: Record<string, string> = {
  sun: '#f57f21',
  mercury: '#838383',
  venus: '#e6bf81',
  mars: '#b25a3e',
  jupiter: '#aba295',
  saturn: '#d7c4a1',
  uranus: '#9cccd2',
  neptune: '#3553ac',
  'lunar-relief': '#808080',
  'saturn-ring': 'rgba(200,184,156,0.35)',
}

const vector = (q: number) => {
  const p = viewpoint(q)
  return new T.Vector3(p.x, p.y, p.z)
}
function expedition() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(62.77, 1, 0.0001, 20000)
  const loader = new T.ImageLoader()
  const textures = new Map<
    string,
    { map: T.Texture; loadAt: number; requested: boolean }
  >()
  let disposed = false
  function texture(name: string, color = true, loadAt = 28) {
    const existing = textures.get(name)
    if (existing) return existing.map
    const swatch = document.createElement('canvas')
    swatch.width = swatch.height = 1
    const ctx = swatch.getContext('2d')!
    ctx.fillStyle = distantAlbedo[name] ?? '#808080'
    ctx.fillRect(0, 0, 1, 1)
    const t = new T.Texture(swatch)
    t.needsUpdate = true
    t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace
    t.wrapS = T.RepeatWrapping
    textures.set(name, { map: t, loadAt, requested: false })
    return t
  }
  const light = new T.DirectionalLight(0xfff2df, 2.3)
  light.position.set(0.86, 0.48, 0.42)
  scene.add(light, new T.AmbientLight(0x8794ac, 0.16))
  const locations: {
    mesh: T.Object3D
    center: T.Vector3
    size: number
    spin: number
  }[] = []
  function place(mesh: T.Object3D, center: T.Vector3, size: number, spin = 0) {
    locations.push({ mesh, center, size, spin })
    scene.add(mesh)
    return mesh
  }
  const sphere = new T.SphereGeometry(1, 80, 48)
  function globe(name: string, r: number, q: number, offset: T.Vector3) {
    const map = texture(name, true, q - 14),
      luminous = name === 'sun'
    const mat = luminous
      ? new T.MeshBasicMaterial({ map })
      : new T.MeshStandardMaterial({ map, roughness: 1 })
    const obj = new T.Group()
    obj.add(new T.Mesh(sphere, mat))
    const c = vector(q).add(offset)
    place(obj, c, r, 0.008)
    return obj
  }
  const earthMask = new T.Mesh(
    sphere,
    new T.MeshBasicMaterial({ colorWrite: false }),
  )
  place(earthMask, new T.Vector3(), 0.999)
  earthMask.renderOrder = -100
  const moonSize = 0.273,
    relief = texture('lunar-relief', false)
  const lunar = new T.Mesh(
    new T.SphereGeometry(1, 256, 144),
    new T.ShaderMaterial({
      uniforms: { relief: { value: relief } },
      vertexShader: `uniform sampler2D relief; varying vec2 mapUv; varying vec3 surfacePoint;
        void main(){mapUv=uv; surfacePoint=position*(1.+.042*(texture2D(relief,uv).r-.5));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(surfacePoint,1.);}`,
      fragmentShader: lunarFragment,
    }),
  )
  place(lunar, new T.Vector3().copy(encounterCenter('moon')), moonSize)
  function spaceStation() {
    const g = new T.Group(),
      silver = new T.MeshStandardMaterial({
        color: 0xb4bbc2,
        metalness: 0.44,
        roughness: 0.54,
      }),
      gold = new T.MeshStandardMaterial({ color: 0x966635 }),
      cell = new T.MeshStandardMaterial({
        color: 0x3d5068,
        metalness: 0.25,
        roughness: 0.62,
      })
    function box(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      mat: T.Material,
    ) {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
      m.position.set(x, y, z)
      g.add(m)
    }
    box(0, 0, 0, 2.5, 0.04, 0.055, silver)
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const x = s * (0.5 + j * 0.18)
        for (const sign of [-1, 1]) {
          box(x, sign * 0.34, 0, 0.16, 0.58, 0.018, gold)
          for (let k = 0; k < 5; k++)
            box(x, sign * (0.12 + k * 0.104), 0.013, 0.145, 0.091, 0.012, cell)
        }
      }
    for (let i = 0; i < 5; i++) {
      const m = new T.Mesh(new T.CylinderGeometry(0.09, 0.1, 0.32, 16), silver)
      m.rotation.x = Math.PI / 2
      m.position.set((i % 2) * 0.14, 0, i * 0.2 - 0.39)
      g.add(m)
      for (const dz of [-0.143, -0.075, 0.073, 0.143]) {
        const collar = new T.Mesh(
          new T.CylinderGeometry(0.102, 0.102, 0.017, 20),
          silver,
        )
        collar.position.copy(m.position)
        collar.position.z += dz
        collar.rotation.x = Math.PI / 2
        g.add(collar)
      }
      box(m.position.x, 0.09, m.position.z, 0.045, 0.016, 0.15, gold)
    }
    for (let i = 0; i < 10; i++) {
      const brace = new T.Mesh(new T.BoxGeometry(0.21, 0.014, 0.018), silver)
      brace.rotation.z = i % 2 ? 0.43 : -0.43
      brace.position.set((i - 4.5) * 0.19, 0.042, 0)
      g.add(brace)
    }
    for (const side of [-1, 1]) {
      const lab = new T.Mesh(
        new T.CylinderGeometry(0.075, 0.075, 0.42, 16),
        silver,
      )
      lab.rotation.z = Math.PI / 2
      lab.position.set(0.19 * side, 0, 0.13)
      g.add(lab)
      for (let k = 0; k < 3; k++)
        box(0.31 * side, 0.04, -0.13 - k * 0.1, 0.25, 0.027, 0.091, silver)
    }
    g.rotation.set(0.67, 0.24, -0.25)
    return g
  }
  const iss = place(
    spaceStation(),
    new T.Vector3().copy(encounterCenter('station')),
    0.0012,
  )
  for (const [name, q, r, side] of planets) {
    const obj = globe(
      name,
      r,
      q,
      new T.Vector3(r * 0.72 * side, -r * 1.17, -r * 4.15),
    )
    if (name === 'saturn') {
      const ring = new T.RingGeometry(1.24, 2.32, 192, 6)
      const uv = ring.attributes.uv!,
        p = ring.attributes.position!
      for (let i = 0; i < p.count; i++)
        uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - 1.24) / 1.08, 0.5)
      const mesh = new T.Mesh(
        ring,
        new T.MeshBasicMaterial({
          map: texture('saturn-ring', true, 57),
          side: T.DoubleSide,
          transparent: true,
          depthWrite: false,
          color: 0xffdfb3,
        }),
      )
      mesh.rotation.set(1.02, -0.1, -0.21)
      obj.add(mesh)
      obj.rotation.z = 0.3
    }
    if (name === 'jupiter' || name === 'saturn')
      for (let i = 0; i < 3; i++) {
        const m = new T.Mesh(
          sphere,
          new T.MeshStandardMaterial({
            color: [0xd6ba72, 0x97908b, 0xc9b9ac][i],
            bumpMap: relief,
            bumpScale: 0.014,
          }),
        )
        m.scale.setScalar(0.04 + i * 0.015)
        m.position.set(-1.58 - i * 0.84, 0.1 + i * 0.17, 0.62 * Math.sin(i))
        obj.add(m)
      }
  }
  const dwarfCenter = vector(84).add(new T.Vector3(-48, 14, -154))
  const dwarf = new T.Mesh(
    sphere,
    new T.MeshBasicMaterial({ color: 0xff9d69, map: texture('sun') }),
  )
  place(dwarf, dwarfCenter, 27, 0.015)
  const companion = new T.Mesh(
    sphere,
    new T.MeshStandardMaterial({
      map: texture('mars'),
      color: 0x84766a,
      roughness: 1,
    }),
  )
  place(companion, dwarfCenter.clone().add(new T.Vector3(42, -7, 3)), 4)
  const cloudCenter = vector(88),
    cloudRadius = viewpoint(88).unit * 1.65
  cloudCenter.add(
    new T.Vector3(cloudRadius * 1.12, cloudRadius * 0.34, -cloudRadius * 2.3),
  )
  const volume = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.BackSide,
    uniforms: {
      observer: { value: new T.Vector3() },
      time: { value: 0 },
      exposure: { value: 1 },
    },
    vertexShader:
      'varying vec3 local;void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: nebulaFragment,
  })
  const cloudGeometry = new T.SphereGeometry(1, 40, 28)
  place(new T.Mesh(cloudGeometry, volume), cloudCenter, cloudRadius)
  // An illustrated far-side dust lane behind the local encounter. Its fixed
  // optical position provides a depth cue without moving the flight subject.
  const dustCenter = vector(84).add(new T.Vector3(75, -47, -340))
  const dustRadius = 160
  const dustVolume = volume.clone()
  const dustLane = place(
    new T.Mesh(cloudGeometry, dustVolume),
    dustCenter,
    dustRadius,
  )
  dustLane.rotation.set(0.23, 0, -0.35)
  const dustRotation = dustLane.quaternion.clone().invert()
  const cluster = new T.BufferGeometry(),
    clusterPositions = [],
    clusterColors = []
  let seed = 9529
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 860; i++) {
    const x = (random() + random() + random() - 1.5) * 0.7
    const y = 0.18 * Math.sin(4 * x) + (random() - 0.5) * 0.39
    clusterPositions.push(x, y, (random() - 0.5) * 0.89)
    const brightness = 0.24 + random() ** 4 * 0.76
    clusterColors.push(brightness * 0.74, brightness * 0.85, brightness)
  }
  cluster.setAttribute(
    'position',
    new T.Float32BufferAttribute(clusterPositions, 3),
  )
  cluster.setAttribute('color', new T.Float32BufferAttribute(clusterColors, 3))
  const youngStars = new T.Points(
    cluster,
    new T.ShaderMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { gain: { value: 1 } },
      vertexShader:
        'varying vec3 tint;uniform float gain;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float k=length(modelMatrix[0].xyz)/max(.001,-mv.z);gl_PointSize=clamp(k*2.2,1.,7.);tint=color*gain*min(1.,k*k*9.);gl_Position=projectionMatrix*mv;}',
      fragmentShader:
        'varying vec3 tint;void main(){vec2 d=gl_PointCoord*2.-1.;gl_FragColor=vec4(tint,exp(-4.*dot(d,d)));}',
    }),
  )
  place(youngStars, cloudCenter, cloudRadius)
  const localLight = youngStars.material.clone()
  const localCluster = place(
    new T.Points(cluster, localLight),
    vector(84).add(new T.Vector3(30, 42, -220)),
    95,
  )
  function points(kind: Structure | 'stars', center: T.Vector3, r: number) {
    const field = makeStructure(kind === 'stars' ? 'disk' : kind, false)
    if (kind === 'stars') {
      let seed = 519
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < field.positions.length; i++)
        field.positions[i] = (random() - 0.5) * 2
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(field.positions, 3))
    geo.setAttribute('color', new T.BufferAttribute(field.colors, 3))
    geo.setAttribute('diameter', new T.BufferAttribute(field.diameters, 1))
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending: T.AdditiveBlending,
      uniforms: {
        span: { value: 1 },
        pixels: { value: 600 },
        gain: { value: 1 },
      },
      vertexShader: `attribute float diameter;varying vec3 tint;uniform float span,pixels,gain;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float s=span*pixels/max(.0001,-v.z);float radius=diameter*s*${kind === 'stars' ? '.00032' : '.0025'};gl_PointSize=clamp(radius,1.,${kind === 'stars' ? '8.' : '14.'});tint=color*gain*min(1.,radius*radius);}`,
      fragmentShader:
        'varying vec3 tint;void main(){vec2 p=gl_PointCoord*2.-1.;float k=dot(p,p);gl_FragColor=vec4(tint,exp(-4.*k)*(1.-smoothstep(.64,1.,k)));}',
    })
    const mesh = new T.Points(geo, mat)
    place(mesh, center, r)
    return { mesh, mat }
  }
  const layers = [
    { kind: 'stars', size: 160000 },
    { kind: 'disk', size: 440000 },
    { kind: 'cluster', size: 7700000 },
    { kind: 'web', size: 380000000 },
  ] as const
  const fields: ReturnType<typeof points>[] = []
  const exposureStart = [77, 89, 97, 101]
  const exposureEnd = [83, 95, 102, 109]
  // The Local Group spirals share the disk buffer. Their separate positions,
  // inclinations and apparent diameters resolve as the observer leaves our galaxy.
  const neighbors: {
    mesh: T.Points
    material: T.ShaderMaterial
    radius: number
  }[] = []
  const observer = new T.Vector3()
  function frame(f: Flight, aspect: number, pixels: number) {
    for (const [name, item] of textures) {
      if (item.requested || f.q < item.loadAt) continue
      item.requested = true
      loader.load(
        '/media/worlds/' + name + '.webp',
        (image) => {
          if (disposed) return
          // Full maps need new immutable GPU storage at their native dimensions.
          item.map.dispose()
          item.map.source = new T.Source(image)
          item.map.needsUpdate = true
        },
        undefined,
        () => {
          item.requested = false
          item.loadAt = f.q + 1
        },
      )
    }
    const next = layers[fields.length]
    if (next && f.q >= exposureStart[fields.length]! - 4) {
      const field = points(next.kind, new T.Vector3(), next.size)
      fields.push(field)
      if (next.kind === 'web') {
        // Overlapping samples extend the survey outside the outbound view cone.
        for (const [x, y, z, angle] of [
          [-2.9, 0.4, 2.3, 0.7],
          [2.8, -0.2, 2.9, -0.5],
          [0.4, 2.2, 3.4, 1.3],
          [-0.2, -1.9, 3.8, 2.4],
          [0.2, 0.35, 5.4, 1.8],
        ] as const) {
          const mesh = new T.Points(field.mesh.geometry, field.mat)
          mesh.rotation.set(angle * 0.3, angle, angle * 0.51)
          place(
            mesh,
            new T.Vector3(x, y, z).multiplyScalar(next.size),
            next.size,
          )
        }
      }
      if (next.kind === 'disk') {
        for (const [x, y, z, radius, tilt, roll] of [
          [-710000, 205000, 260000, 510000, 0.68, -0.62],
          [510000, -178000, -165000, 220000, -0.27, 0.91],
        ] as const) {
          const material = field.mat.clone()
          const mesh = new T.Points(field.mesh.geometry, material)
          mesh.rotation.set(tilt, 0, roll)
          place(mesh, new T.Vector3(x, y, z), radius)
          neighbors.push({ mesh, material, radius })
        }
      }
    }
    const p = viewpoint(f.q, f.time)
    observer.set(p.x, p.y, p.z)
    cam.aspect = aspect
    cam.updateProjectionMatrix()
    cam.rotation.order = 'YXZ'
    cam.rotation.set(f.tilt, -f.heading, 0)
    cam.updateMatrixWorld()
    iss.rotation.y = 0.24 + 0.11 * Math.sin(f.time * 0.12)
    for (const l of locations) {
      l.mesh.position.copy(l.center).sub(observer).divideScalar(p.unit)
      l.mesh.scale.setScalar(l.size / p.unit)
      const distance = l.mesh.position.length(),
        angular = l.size / p.unit / Math.max(0.00001, distance)
      l.mesh.visible =
        angular > 0.00025 && distance - (l.size / p.unit) * 3 < cam.far
      if (l.spin) l.mesh.rotation.y = f.time * l.spin
    }
    volume.uniforms
      .observer!.value.copy(observer)
      .sub(cloudCenter)
      .divideScalar(cloudRadius)
    volume.uniforms.time!.value = f.time
    volume.uniforms.exposure!.value = T.MathUtils.smoothstep(
      cloudRadius / Math.max(1, observer.distanceTo(cloudCenter)),
      0.08,
      0.34,
    )
    const localExposure =
      T.MathUtils.smoothstep(f.q, 82, 83.7) *
      (1 - T.MathUtils.smoothstep(f.q, 84.7, 86))
    dustLane.visible = dustLane.visible && localExposure > 0
    localCluster.visible = localCluster.visible && localExposure > 0
    localLight.uniforms.gain!.value = 0.82 * localExposure
    dustVolume.uniforms
      .observer!.value.copy(observer)
      .sub(dustCenter)
      .divideScalar(dustRadius)
      .applyQuaternion(dustRotation)
    dustVolume.uniforms.time!.value = f.time
    dustVolume.uniforms.exposure!.value = 0.34 * localExposure
    for (const neighbor of neighbors) {
      neighbor.mesh.visible = neighbor.mesh.visible && f.q > 94
      neighbor.material.uniforms.span!.value = neighbor.radius / p.unit
      neighbor.material.uniforms.pixels!.value = pixels
      neighbor.material.uniforms.gain!.value =
        1.25 * T.MathUtils.smoothstep(f.q, 94, 99)
    }
    fields.forEach(({ mat: m, mesh }, i) => {
      mesh.visible = mesh.visible && f.q > exposureStart[i]!
      m.uniforms.span!.value = layers[i]!.size / p.unit
      m.uniforms.pixels!.value = pixels
      m.uniforms.gain!.value =
        (i === 0 ? 1 : 1.45) *
        T.MathUtils.smoothstep(f.q, exposureStart[i]!, exposureEnd[i]!)
    })
  }
  function dispose() {
    const gs = new Set<T.BufferGeometry>(),
      ms = new Set<T.Material>()
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Points) {
        gs.add(o.geometry)
        ms.add(o.material)
      }
    })
    gs.forEach((g) => g.dispose())
    ms.forEach((m) => m.dispose())
    disposed = true
    textures.forEach(({ map }) => map.dispose())
  }
  return { scene, cam, frame, dispose }
}
export default function Cosmos({ flight }: { flight: Flight }) {
  const world = useRef<ReturnType<typeof expedition> | null>(null)
  useEffect(() => {
    world.current = expedition()
    return () => {
      world.current?.dispose()
      world.current = null
    }
  }, [])
  useFrame(({ gl, size }) => {
    const w = world.current
    if (!w || flight.q < 17) return
    w.frame(flight, size.width / size.height, size.height * gl.getPixelRatio())
    const clear = gl.autoClear
    gl.autoClear = false
    gl.clearDepth()
    gl.render(w.scene, w.cam)
    gl.autoClear = clear
  }, 2)
  return null
}
