import * as T from 'three'
import { marginalSand, attenuateInWater } from './waterVisibility'
import { floorHeight } from './bathymetry'
import { laneX, laneZ, stationAtDepth } from './transect'
import { Specimen, tissue } from './specimens'

export function seedStream(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
const whaleStation = stationAtDepth(4500)
const fallX = laneX(whaleStation) + 1,
  fallZ = laneZ(whaleStation) - 12.5

export function seabed(
  map: T.Texture,
  stone: T.Texture,
  shelf: T.Texture,
  failed: () => void,
) {
  const group = new T.Group()
  const material = new T.MeshStandardMaterial({ map, roughness: 0.96 })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.shelfMap = { value: shelf }
    shader.uniforms.basaltMap = { value: stone }
    shader.uniforms.fallCenter = { value: new T.Vector2(fallX, fallZ) }
    shader.vertexShader =
      'varying vec3 seabedSite;varying float slope;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nseabedSite=position;slope=1.-normal.y;',
      )
    shader.fragmentShader =
      'varying vec3 seabedSite;varying float slope;uniform sampler2D basaltMap,shelfMap;uniform vec2 fallCenter;\n' +
      marginalSand +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
    vec3 p=seabedSite;
    vec2 uv=p.xz*.20+vec2(.32,.58)*p.y*.17;
    vec3 mud=texture2D(map,uv).rgb;
    vec3 grit=texture2D(map,mat2(.8,.6,-.6,.8)*uv*.47).rgb;
    vec3 face=normalize(cross(dFdx(p),dFdy(p)));
    vec3 weights=pow(abs(face),vec3(3.)); weights/=max(.001,dot(weights,vec3(1.)));
    vec3 rock=texture2D(basaltMap,p.zy*.20).rgb*weights.x+
              texture2D(basaltMap,p.xz*.21).rgb*weights.y+
              texture2D(basaltMap,p.xy*.20).rgb*weights.z;
    float faults=sin(p.x*.43+p.z*.17+2.7*sin(p.z*.19+p.y*.06))*.5+.5;
    float fracture=smoothstep(.08,.59,slope+.22*faults-.07);
    vec3 sediment=mix(mud,grit,.25)*vec3(.79,.83,.81)*(.85+.16*faults);
    vec3 basalt=rock*vec3(.76,.84,.91)*(.84+.29*faults);
    vec2 fall=p.xz-fallCenter;
    fall.y-=.77*sin(fall.x*.32)-fall.x*.15;
    float organics=exp(-fall.x*fall.x*.032-fall.y*fall.y*.40);
    sediment*=mix(vec3(1.),vec3(.51,.53,.47),organics*(.80+.18*faults));
    float offshore=smoothstep(49.,78.,max(abs(p.x),abs(p.z))+min(0.,2.*sin(p.x*.23+p.z*.14)));
    diffuseColor.rgb*=mix(shelfSand(shelfMap,p),mix(sediment,basalt,fracture),offshore);
    `,
      )
  }
  attenuateInWater(material)
  const worker = new Worker(
    new URL('./bathymetry.worker.ts', import.meta.url),
    { type: 'module' },
  )
  worker.onerror = (event) => {
    event.preventDefault()
    failed()
  }
  const tiles = new Map<string, T.Mesh<T.BufferGeometry> | null>()
  const indices: number[] = []
  for (let j = 0; j < 32; j++)
    for (let i = 0; i < 32; i++) {
      const a = j * 33 + i
      indices.push(a, a + 33, a + 1, a + 1, a + 33, a + 34)
    }
  worker.onmessage = ({
    data,
  }: {
    data: {
      column: number
      row: number
      positions: Float32Array
      normals: Float32Array
    }
  }) => {
    const key = data.column + ',' + data.row
    if (tiles.get(key) !== null) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(data.positions, 3))
    g.setAttribute('normal', new T.BufferAttribute(data.normals, 3))
    g.setIndex(indices)
    g.computeBoundingSphere()
    const tile = new T.Mesh(g, material)
    tiles.set(key, tile)
    group.add(tile)
  }
  let lastRow = Infinity,
    lastColumn = Infinity
  function track(x: number, z: number) {
    const column = Math.floor(x / 48),
      row = Math.floor(z / 48)
    if (row === lastRow && column === lastColumn) return
    lastRow = row
    lastColumn = column
    const wanted = new Set<string>(),
      requests: [number, number][] = []
    for (let j = row - 3; j <= row + 3; j++)
      for (let i = column - 3; i <= column + 3; i++) {
        if ((i === -1 || i === 0) && (j === -1 || j === 0)) continue // existing reef mesh
        const key = i + ',' + j
        wanted.add(key)
        if (!tiles.has(key)) {
          tiles.set(key, null)
          requests.push([i, j])
        }
      }
    requests.sort(
      (a, b) =>
        Math.hypot(a[0] - column, a[1] - row) -
        Math.hypot(b[0] - column, b[1] - row),
    )
    for (const request of requests) worker.postMessage(request)
    for (const [key, tile] of tiles)
      if (!wanted.has(key)) {
        if (tile) {
          group.remove(tile)
          tile.geometry.dispose()
        }
        tiles.delete(key)
      }
  }
  const random = seedStream(814),
    obj = new T.Object3D()
  const rockMat = tissue('#b1a99c', {
    map: stone,
    bumpMap: stone,
    bumpScale: 0.17,
    roughness: 0.93,
  })
  for (let family = 0; family < 3; family++) {
    const g = new T.IcosahedronGeometry(1, 1),
      positions = g.attributes.position!
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i),
        y = positions.getY(i),
        z = positions.getZ(i)
      const r =
        1 + 0.21 * Math.sin(3.1 * x + 2 * z + family) * Math.cos(4 * y - z)
      positions.setXYZ(i, x * r + 0.18 * y, y * r * 0.67, z * r)
    }
    g.computeVertexNormals()
    const rocks = new T.InstancedMesh(g, rockMat, 270)
    for (let i = 0; i < rocks.count; i++) {
      const s = 4 + random() * 92,
        z = laneZ(s),
        x = laneX(s) + (random() - 0.5) * 122
      const talus = Math.abs(x - laneX(s)) > 11 && s > 54
      const r = 0.08 + Math.pow(random(), 3) * (talus ? 4.7 : 1.1)
      obj.position.set(x, floorHeight(x, z) - 0.17 * r, z)
      const dx = (floorHeight(x + 0.25, z) - floorHeight(x - 0.25, z)) * 2
      const dz = (floorHeight(x, z + 0.25) - floorHeight(x, z - 0.25)) * 2
      obj.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(-dx, 1, -dz).normalize(),
      )
      obj.scale.set(
        r * (1 + random()),
        r * (0.5 + random()),
        r * (0.75 + random()),
      )
      obj.rotateY(random() * 6.28)
      obj.rotateX((random() - 0.5) * 0.29)
      obj.updateMatrix()
      rocks.setMatrixAt(i, obj.matrix)
      rocks.setColorAt(i, new T.Color().setScalar(0.51 + random() * 0.48))
    }
    group.add(rocks)
  }
  return {
    group,
    track,
    stop: () => {
      worker.terminate()
      material.dispose()
    },
  }
}

export function whaleFall(silt: T.Texture) {
  const b = new Specimen(),
    bone = tissue('#b7ad93', { roughness: 0.94 }),
    dark = tissue('#80745b')
  // Adhering silt and uneven staining follow each exposed bone surface.
  bone.onBeforeCompile = (shader) => {
    shader.uniforms.sediment = { value: silt }
    shader.vertexShader =
      'varying vec3 boneSite, boneNormal;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nboneSite=position; boneNormal=normal;',
      )
    shader.fragmentShader =
      'uniform sampler2D sediment; varying vec3 boneSite, boneNormal;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 p=boneSite;
        vec3 coat=texture2D(sediment,p.xy*.64+p.zy*.39).rgb;
        float stain=clamp(.21+.35*(1.-boneNormal.y)+.23*sin(p.x*1.4+sin(p.z*2.7)),.15,.89);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.29,.28,.20)+1.27*coat,stain);`,
      )
  }
  const z = fallZ,
    x = fallX
  const bed = (u: number, w: number) =>
    floorHeight(x + u, z + w) - floorHeight(x, z)
  const spine = (u: number) => 0.77 * Math.sin(u * 0.32) - u * 0.15
  function center(u: number): [number, number, number] {
    const w = spine(u)
    return [u, bed(u, w) + 0.32, w]
  }
  // Curved vertebral column tapers into the tail; ribs have individually
  // grounded tips. The paired maxillae enclose an open baleen-whale rostrum.
  for (let i = 0; i < 37; i++) {
    const t = i / 36,
      u = -3.2 + t * 10.5,
      [, y, w] = center(u),
      r = 0.32 * (1 - 0.77 * t)
    const half = 0.13 - t * 0.047
    const centrum = new T.LatheGeometry(
      [
        new T.Vector2(0, -half),
        new T.Vector2(r, -half * 0.93),
        new T.Vector2(r * 0.78, -half * 0.42),
        new T.Vector2(r * 0.76, half * 0.37),
        new T.Vector2(r * 0.96, half * 0.92),
        new T.Vector2(0, half),
      ],
      12,
    )
    centrum.rotateZ(Math.PI * 0.5)
    centrum.rotateY(0.12 * Math.sin(i * 0.45))
    centrum.translate(u, y, w)
    b.part(bone, centrum)
    if (i >= 12 && i < 29) {
      for (const side of [-1, 1]) {
        b.limb(
          bone,
          [
            [u, y, w],
            [u + 0.05, y + 0.04, w + side * r],
            [u + 0.17, y + 0.07, w + side * r * 2.3],
          ],
          [r * 0.54, r * 0.35, 0.027],
          6,
          6,
        )
      }
    }
    if (i < 25)
      b.limb(
        bone,
        [
          [u, y, w],
          [u + 0.03, y + r, w],
          [u + 0.13, y + r * (1.4 + Math.sin(i * 0.14)), w - 0.09],
        ],
        [r * 0.42, r * 0.32, 0.025],
        6,
        5,
      )
    if (i < 15)
      for (const n of [-1, 1]) {
        if ((i === 2 && n === -1) || (i === 10 && n === 1)) continue
        const reach =
            (1.18 + 0.4 * Math.sin(((i + 0.5) / 16) * Math.PI)) *
            (1 - 0.026 * i) *
            (0.93 + 0.1 * Math.sin(i * 1.6 + n)),
          end = w + n * reach
        b.limb(
          bone,
          [
            [u, y + 0.09, w + n * 0.18],
            [u - 0.06, y + 0.56 + 0.12 * Math.sin(i * 0.53 + n), w + n * 0.72],
            [
              u + 0.16,
              y + 0.46 + 0.16 * Math.cos(i * 0.42 - n),
              end - 0.09 * n,
            ],
            [u + 0.45, bed(u + 0.45, end) + 0.12, end],
            [u + 0.6, bed(u + 0.6, end - 0.22 * n) + 0.04, end - 0.22 * n],
          ],
          [0.094, 0.077, 0.066, 0.056, 0.023],
          8,
          17,
        )
      }
  }
  const [, y, w] = center(-3.4)
  b.lobe(bone, [-3.7, y + 0.05, w], [0.75, 0.43, 0.76])
  for (const n of [-1, 1]) {
    b.limb(
      bone,
      [
        [-3.45, y + 0.16, w + n * 0.4],
        [-4.18, y + 0.35, w + n * 0.81],
        [-5.05, y + 0.29, w + n * 0.47],
        [-6.24, y + 0.11, w + n * 0.1],
      ],
      [0.23, 0.24, 0.16, 0.044],
      11,
      18,
    )
    b.limb(
      dark,
      [
        [-3.7, y + 0.02, w + n * 0.71],
        [-4.6, y - 0.08, w + n * 1.09],
        [-5.6, y - 0.08, w + n * 0.68],
        [-6.36, y + 0.03, w + n * 0.15],
      ],
      [0.16, 0.14, 0.095, 0.038],
      9,
      18,
    )
  }
  for (const [u, side] of [
    [-1.6, 1],
    [0.9, -1],
  ] as const) {
    const w = spine(u) + side * 1.75
    b.limb(
      dark,
      [
        [u, bed(u, w) + 0.04, w],
        [u + 0.32, bed(u + 0.32, w) + 0.16, w + 0.28],
        [u + 0.75, bed(u + 0.75, w) + 0.12, w + 0.42],
        [u + 1.05, bed(u + 1.05, w) + 0.05, w + 0.3],
      ],
      [0.085, 0.069, 0.049, 0.025],
      8,
      12,
    )
  }
  const remains = b.build()
  remains.position.set(x, floorHeight(x, z), z)
  const colony = new Specimen(),
    worms = tissue('#a75e51'),
    mat = tissue('#d1c49a')
  const rand = seedStream(905)
  for (let i = 0; i < 95; i++) {
    const u = -4 + rand() * 8,
      w = spine(u) + (rand() - 0.5) * 1.35
    const h = bed(u, w) + 0.05
    colony.limb(
      worms,
      [
        [u, h, w],
        [u + 0.024, h + 0.07, w],
        [u + 0.03, h + 0.15 * rand() + 0.05, w - 0.015],
      ],
      [0.021, 0.015, 0.009],
      4,
      4,
    )
    if (i % 3 === 0) colony.lobe(mat, [u, h + 0.018, w], [0.17, 0.035, 0.1])
  }
  const microbes = colony.build()
  remains.add(microbes)
  const patch = new Specimen(),
    biofilm = tissue('#c9cab6')
  for (let i = 0; i < 33; i++) {
    const u = -3 + rand() * 6.8,
      [, h, w] = center(u)
    patch.lobe(
      biofilm,
      [u, h + 0.16 + rand() * 0.07, w + 0.13 * (rand() - 0.5)],
      [0.13, 0.11, 0.17],
    )
  }
  const film = patch.build()
  remains.add(film)
  const flesh = new Specimen(),
    tissueMat = tissue('#74574a')
  for (let i = 0; i < 11; i++) {
    const u = i * 0.53 - 2.9
    const [, h, w] = center(u)
    flesh.lobe(
      tissueMat,
      [u, h + 0.13, w],
      [0.69, 0.42, 0.74 * (1 - i * 0.042)],
      0.12 * Math.sin(i),
    )
  }
  const tissueGroup = flesh.build()
  remains.add(tissueGroup)
  return {
    remains,
    stage: (stage: number) => {
      tissueGroup.visible = stage === 0
      microbes.visible = stage > 0
      film.visible = stage === 2
    },
  }
}
