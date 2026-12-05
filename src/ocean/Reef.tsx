import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import type { Flight } from './motion'
import { makeColonies } from './colonies'
import { marginalSand, attenuateInWater } from './waterVisibility'
import { floorHeight } from './bathymetry'
import { anemones } from './anemones'
import { school } from './shoal'
import fanUrl from './assets/sea-fan.webp'

function ground(tide: { value: number }, texture: T.Texture) {
  const geo = new T.PlaneGeometry(96, 96, 192, 192)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position!
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i)
    // The stream uses 1.5-unit edges. Keep the finer reef perimeter on
    // those same line segments even where the slope curves sharply.
    const side = Math.abs(x) === 48
    if (side || Math.abs(z) === 48) {
      const along = side ? z : x
      const start = Math.floor(along / 1.5) * 1.5
      const h0 = side ? floorHeight(x, start) : floorHeight(start, z)
      const h1 = side
        ? floorHeight(x, start + 1.5)
        : floorHeight(start + 1.5, z)
      pos.setY(i, T.MathUtils.lerp(h0, h1, (along - start) / 1.5))
    } else pos.setY(i, floorHeight(x, z))
  }
  geo.computeVertexNormals()
  const mat = new T.MeshStandardMaterial({ roughness: 0.93 })
  mat.onBeforeCompile = (s) => {
    s.uniforms.substrate = { value: texture }
    s.uniforms.tide = tide
    s.vertexShader =
      'varying vec3 site;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nsite=position;',
      )
    s.fragmentShader =
      'varying vec3 site;uniform sampler2D substrate;uniform float tide;\n' +
      marginalSand +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec2 p=site.xz;
      vec2 uv=(p+.15*sin(p.yx*.7))*.185;
      vec3 a=texture2D(substrate,uv).rgb;
      vec3 b=texture2D(substrate,mat2(.6,.8,-.8,.6)*uv*.79+12.4).rgb;
      float patchMix=smoothstep(-.42,.42,sin(p.x*.53+sin(p.y*.5))+cos(p.y*.41-p.x*.23));
      vec3 rock=mix(a,b,patchMix)*vec3(.74,.90,.91);
      float groove=p.x-2.*sin(p.y*.17);
      float sand=(1.-smoothstep(.22,2.6,abs(groove)+1.1*sin(p.y*.44)+.62*sin(p.x*.83+p.y*.29)))*.85;
      sand*=.65+.32*cos(p.y*.28);
      float grain=dot(b,vec3(.24,.57,.19));
      vec3 bed=mix(rock,vec3(.35,.39,.31)*(.70+.50*grain),sand);
      vec2 uvLight=p*.86+vec2(tide*.13,-tide*.09);
      float lace=abs(sin(uvLight.x*2.3+1.4*sin(uvLight.y))+sin(uvLight.y*2.4+.8*cos(uvLight.x)));
      float dappling=.77+.23*sin(p.x*.75+sin(p.y*.44+tide*.42))*cos(p.y*.55+tide*.29);
      float margin=smoothstep(23.,44.,length(site.xz)+2.8*sin(site.x*.23+site.z*.14));
      diffuseColor.rgb=mix(bed*(dappling+.56*exp(-8.*lace)),shelfSand(substrate,site),margin);`,
      )
  }
  attenuateInWater(mat)
  return new T.Mesh(geo, mat)
}
function fans(sites: T.Vector3[], map: T.Texture, tide: { value: number }) {
  const geo = new T.PlaneGeometry(1, 1, 12, 14)
  geo.translate(0, 0.5, 0)
  const pos = geo.attributes.position!
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i)
    pos.setZ(
      i,
      y * (0.18 * Math.sin(7 * x + 1.3 * y) + 0.12 * Math.sin(4 * y + x)),
    )
  }
  geo.computeVertexNormals()
  const mat = new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.37,
    roughness: 0.84,
    color: '#f3e6d7',
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.tide = tide
    s.vertexShader =
      'uniform float tide;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      float surge=sin(.83*tide+instanceMatrix[3].z*.43)+.3*sin(1.56*tide+position.x*5.);
      transformed.z+=.14*position.y*position.y*surge;
      transformed.x+=.039*position.y*position.y*sin(tide*.62+instanceMatrix[3].x);`,
      )
  }
  const mesh = new T.InstancedMesh(geo, mat, sites.length),
    obj = new T.Object3D()
  sites.forEach((p, i) => {
    obj.position.copy(p)
    obj.rotation.set(0.2 * Math.sin(i), i * 2.399, 0.17 * Math.sin(i * 2.1))
    const h = (i < 5 ? 1.25 : 0.52) + 1.08 * (0.5 + 0.5 * Math.sin(i * 87.52))
    obj.scale.set(h * (0.85 + 0.18 * Math.cos(i * 4.1)), h, h)
    obj.updateMatrix()
    mesh.setMatrixAt(i, obj.matrix)
    mesh.setColorAt(
      i,
      new T.Color().setRGB(
        0.75 + 0.2 * Math.cos(i),
        0.71 + 0.2 * Math.sin(i),
        0.68 + 0.18 * Math.cos(i * 3),
      ),
    )
  })
  return mesh
}
function habitat(texture: T.Texture) {
  const tide = { value: 0 },
    fanMap = new T.TextureLoader().load(fanUrl)
  fanMap.colorSpace = T.SRGBColorSpace
  const colonies = makeColonies(tide, texture),
    floor = ground(tide, texture),
    fanMesh = fans(colonies.fanSites, fanMap, tide)
  const anthias = school(true, 95, tide),
    chromis = school(false, 46, tide),
    group = new T.Group()
  const tentacles = anemones(
    colonies.fanSites.slice(0, 12).map((p, i) => {
      const x = p.x - 0.86,
        z = p.z + 0.46 * Math.cos(i)
      return new T.Vector3(x, floorHeight(x, z) - 0.03, z)
    }),
    tide,
  )
  group.add(floor, colonies.group, fanMesh, anthias, chromis, tentacles)
  const geometry = new Set<T.BufferGeometry>()
  const materials = new Set<T.Material>()
  const instances: T.InstancedMesh[] = []
  group.traverse((object) => {
    if (!(object instanceof T.Mesh)) return
    geometry.add(object.geometry)
    materials.add(object.material)
    if (object instanceof T.InstancedMesh) instances.push(object)
    if (object !== floor) attenuateInWater(object.material, 'reef detail')
  })
  const perches = colonies.fanSites.filter(
    (p) => Math.abs(p.x) < 13 && Math.abs(p.z + 6) < 15,
  )
  const obj = new T.Object3D()
  function swim(t: number) {
    for (const [mesh, near] of [
      [anthias, true],
      [chromis, false],
    ] as const) {
      for (let i = 0; i < mesh.count; i++) {
        const flock = Math.floor(i / (near ? 8 : 15)),
          idx = i % (near ? 8 : 15)
        const base = perches[flock % perches.length]!
        const theta =
          t * (near ? 0.35 : 0.21) +
          flock * 2.1 +
          idx * 0.18 +
          0.11 * Math.sin(t * 0.49 + i)
        const dx = near ? 1.04 : 3.75,
          dz = near ? 0.62 : 1.65
        const x =
          (near ? base.x : Math.sin(flock * 6.7) * 4) +
          dx * Math.sin(theta) +
          0.42 * Math.sin(i * 24.3)
        const z =
          (near ? base.z : -7 - flock * 3) +
          dz * Math.cos(theta) +
          0.39 * Math.sin(i * 2.19)
        const y = near
          ? floorHeight(x, z) +
            1.65 +
            0.86 * Math.sin(0.48 * t + flock) +
            0.35 * Math.sin(i * 4.1) +
            0.12 * Math.sin(t * 1.6 + i)
          : -4.5 -
            flock * 1.9 +
            0.67 * Math.sin(i * 4.3) +
            0.18 * Math.sin(t * 0.89 + idx)
        obj.position.set(x, y, z)
        obj.rotation.set(
          0.09 * Math.sin(theta + i),
          Math.atan2(dz * Math.sin(theta), dx * Math.cos(theta)),
          0.1 * Math.cos(t + idx),
        )
        obj.scale.setScalar(
          (near ? 0.3 : 0.37) + 0.11 * (0.5 + 0.5 * Math.cos(i * 6.8)),
        )
        obj.updateMatrix()
        mesh.setMatrixAt(i, obj.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  return {
    group,
    tide,
    swim,
    releaseGeometry() {
      geometry.forEach((mesh) => mesh.dispose())
      instances.forEach((mesh) => mesh.dispose())
    },
    releaseMaterials() {
      materials.forEach((material) => material.dispose())
      fanMap.dispose()
    },
  }
}

export function Reef({
  flight,
  substrate,
  active,
}: {
  flight: Flight
  substrate: T.Texture
  active: boolean
}) {
  const reef = useMemo(() => habitat(substrate), [substrate]),
    dust = useRef<T.Points>(null)
  const dustGeometry = useMemo(() => {
    const specks = Float32Array.from(
      { length: 1100 * 3 },
      (_, i) => ((Math.sin(i * 234.71) * 896.2) % 1) * 17,
    )
    return new T.BufferGeometry().setAttribute(
      'position',
      new T.BufferAttribute(specks, 3),
    )
  }, [])
  // Release geometry off the shelf. Retain the deterministic CPU habitat,
  // programs and one fan texture until this canvas is destroyed.
  useEffect(() => {
    if (!active) return
    return () => {
      dustGeometry.dispose()
      reef.releaseGeometry()
    }
  }, [active, dustGeometry, reef])
  useEffect(() => () => reef.releaseMaterials(), [reef])
  useFrame(({ camera }) => {
    if (!active || camera.position.y >= 35) return
    reef.tide.value = flight.time
    reef.swim(flight.time)
    if (dust.current) {
      dust.current.position.y = -9 + Math.sin(flight.time * 0.12) * 0.55
      dust.current.rotation.y = flight.time * 0.009
    }
  })
  if (!active) return null
  return (
    <>
      <primitive object={reef.group} />
      <points ref={dust} geometry={dustGeometry}>
        <pointsMaterial
          color="#b5e3dc"
          size={0.017}
          transparent
          opacity={0.43}
          depthWrite={false}
        />
      </points>
    </>
  )
}
