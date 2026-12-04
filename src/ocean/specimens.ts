import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Point = [number, number, number]
type Surface = T.MeshStandardMaterial
export const tissue = (
  color: string,
  extra: T.MeshStandardMaterialParameters = {},
) => new T.MeshStandardMaterial({ color, roughness: 0.71, ...extra })
const vec = (p: Point) => new T.Vector3(...p)

// Assemble anatomical parts by tissue, giving each specimen a small number
// of draws while retaining real thickness, silhouettes and self-occlusion.
export class Specimen {
  private parts = new Map<Surface, T.BufferGeometry[]>()
  part(mat: Surface, g: T.BufferGeometry) {
    const parts = this.parts.get(mat) ?? []
    if (!this.parts.has(mat)) this.parts.set(mat, parts)
    const flat = g.index ? g.toNonIndexed() : g
    flat.deleteAttribute('uv')
    parts.push(flat)
    if (g !== flat) g.dispose()
  }
  lobe(mat: Surface, p: Point, scale: Point, rz = 0, rx = 0) {
    const g = new T.SphereGeometry(1, 20, 14)
    g.scale(...scale)
    g.rotateZ(rz)
    g.rotateX(rx)
    g.translate(...p)
    this.part(mat, g)
  }
  limb(mat: Surface, path: Point[], radii: number[], sides = 7, steps = 16) {
    const curve = new T.CatmullRomCurve3(path.map(vec))
    const frames = curve.computeFrenetFrames(steps, false)
    const points: number[] = [],
      indices: number[] = []
    const v = new T.Vector3()
    for (let j = 0; j <= steps; j++) {
      const u = j / steps,
        center = curve.getPointAt(u),
        n = frames.normals[j]!,
        b = frames.binormals[j]!
      const s = u * (radii.length - 1),
        ix = Math.floor(s)
      const r = T.MathUtils.lerp(
        radii[ix]!,
        radii[Math.min(ix + 1, radii.length - 1)]!,
        s - ix,
      )
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * Math.PI * 2
        v.copy(center)
          .addScaledVector(n, r * Math.cos(a))
          .addScaledVector(b, r * Math.sin(a))
        points.push(v.x, v.y, v.z)
        if (j < steps) {
          const i = j * sides + k,
            l = j * sides + ((k + 1) % sides)
          indices.push(i, l, i + sides, l, l + sides, i + sides)
        }
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    this.part(mat, g)
  }
  build() {
    const group = new T.Group()
    for (const [mat, geometries] of this.parts) {
      const g = mergeGeometries(geometries)
      group.add(new T.Mesh(g, mat))
      geometries.forEach((part) => part.dispose())
    }
    return group
  }
}

// Local surface pigmentation follows the animal as it swims. The tissue
// pattern remains in specimen coordinates when the mantle contracts.
function pigment(mat: Surface, contrast: number) {
  const compile = mat.onBeforeCompile.bind(mat)
  const cacheKey = mat.customProgramCacheKey()
  mat.onBeforeCompile = (s, renderer) => {
    compile(s, renderer)
    s.vertexShader =
      'varying vec3 skinPoint;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nskinPoint=position;',
      )
    s.fragmentShader =
      'varying vec3 skinPoint;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec3 p=skinPoint;
      float fold=sin(22.*p.y+5.*sin(p.x*9.+p.z*11.));
      float mottling=sin(11.*p.x+4.*sin(7.*p.z+2.*p.y))*sin(9.*p.y-3.*p.z);
      float punctate=pow(max(0.,sin(109.*p.x+sin(32.*p.y))*sin(93.*p.y+19.*p.z)),5.);
      diffuseColor.rgb*=1.+${contrast.toFixed(2)}*(.36*mottling+.17*fold-.65*punctate);
      diffuseColor.rgb*=mix(vec3(.82,.87,.86),vec3(1.16,1.05,.96),.5+.5*mottling);`,
      )
  }
  mat.customProgramCacheKey = () => cacheKey + '-pigment-' + contrast
  return mat
}

function finMembrane(b: Specimen, mat: Surface, side: number) {
  const p: number[] = [],
    indices: number[] = [],
    nx = 13,
    ny = 23
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const v = j / ny,
        u = i / nx,
        span = Math.pow(Math.sin(Math.PI * v), 0.86)
      const x = side * (0.065 + 0.88 * span * u)
      p.push(
        x,
        0.09 + v * 1.22 - 0.23 * u * span,
        0.09 * span + 0.2 * u * span * Math.sin(v * 5.9 + u * 2.1),
      )
      const k = j * (nx + 1) + i
      if (i < nx && j < ny)
        indices.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  b.part(mat, g)
}
export function driftingTissue(
  mat: Surface,
  time: { value: number },
  hinge: number,
  amount: number,
) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.driftTime = time
    s.vertexShader =
      'uniform float driftTime;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    float freeLength=max(0.,${hinge.toFixed(2)}-position.y);
    transformed.x+=freeLength*${amount.toFixed(3)}*sin(position.y*1.5+driftTime*.85+position.z);
    transformed.z+=freeLength*${amount.toFixed(3)}*.72*cos(position.y+driftTime*.72+position.x);`,
      )
  }
  mat.customProgramCacheKey = () => `flex-${hinge}-${amount}`
  return mat
}

export function jelly(tide: { value: number }) {
  const b = new Specimen()
  const skin = driftingTissue(
    tissue('#bc7269', {
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.32,
    }),
    tide,
    0,
    0.07,
  )
  const vein = driftingTissue(tissue('#ae584e'), tide, 0, 0.12)
  pigment(skin, 0.83)
  pigment(vein, 0.58)
  const guts = pigment(tissue('#86352d'), 1.1)
  const rings = [
    new T.Vector2(0.015, 0.54),
    new T.Vector2(0.26, 0.51),
    new T.Vector2(0.48, 0.38),
    new T.Vector2(0.61, 0.19),
    new T.Vector2(0.7, 0.14),
    new T.Vector2(0.77, -0.015),
    new T.Vector2(0.64, 0.045),
    new T.Vector2(0.44, 0.23),
    new T.Vector2(0.01, 0.28),
  ]
  const dome = new T.LatheGeometry(rings, 72)
  const pos = dome.attributes.position!
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      r = Math.hypot(x, z),
      a = Math.atan2(z, x)
    pos.setY(i, pos.getY(i) + Math.pow(r / 0.77, 5) * 0.075 * Math.cos(18 * a))
  }
  dome.computeVertexNormals()
  b.part(skin, dome)
  b.lobe(guts, [0, 0.22, 0], [0.26, 0.17, 0.26])
  for (let i = 0; i < 18; i++) {
    const a = (i * 2 * Math.PI) / 18,
      c = Math.cos(a),
      s = Math.sin(a)
    b.limb(
      vein,
      [
        [0.17 * c, 0.47, 0.17 * s],
        [0.49 * c, 0.35, 0.49 * s],
        [0.63 * c, 0.15, 0.63 * s],
        [0.745 * c, 0.035, 0.745 * s],
      ],
      [0.012, 0.015, 0.009, 0.004],
      5,
      9,
    )
    const len = i === 1 ? 2.8 : 0.46 + 0.44 * (0.5 + 0.5 * Math.cos(i * 8.1))
    b.limb(
      vein,
      [
        [0.71 * c, 0.04, 0.71 * s],
        [0.72 * c, -len * 0.3, 0.72 * s],
        [0.65 * c + 0.11, -len * 0.72, 0.66 * s],
        [0.67 * c + 0.19, -len, 0.66 * s + 0.09],
      ],
      [0.015, 0.013, 0.007, 0.001],
      5,
      10,
    )
  }
  return b.build()
}

export function squid(tide: { value: number }) {
  const b = new Specimen(),
    skin = driftingTissue(
      tissue('#a7918b', { roughness: 0.38 }),
      tide,
      -0.5,
      0.055,
    )
  pigment(skin, 1.0)
  const fin = tissue('#ae9290', {
    transparent: true,
    opacity: 0.76,
    side: T.DoubleSide,
    roughness: 0.33,
  })
  b.limb(
    skin,
    [
      [0, -0.22, 0],
      [0, 0.2, 0],
      [0.03, 0.8, 0.04],
      [0.06, 1.3, 0.08],
    ],
    [0.15, 0.25, 0.18, 0.013],
    22,
    22,
  )
  b.lobe(skin, [0, -0.35, 0], [0.24, 0.23, 0.21])
  for (const n of [-1, 1]) {
    finMembrane(b, fin, n)
    for (let j = 0; j < 8; j++) {
      const v = (j + 0.7) / 9,
        span = Math.pow(Math.sin(Math.PI * v), 0.86),
        y = 0.09 + 1.22 * v
      b.limb(
        skin,
        [
          [n * 0.1, y, 0.02],
          [n * (0.12 + 0.37 * span), y - 0.065, 0.1],
          [
            n * (0.065 + 0.82 * span),
            y - 0.2 * span,
            0.08 * span + 0.15 * span * Math.sin(v * 5.9 + 1.9),
          ],
        ],
        [0.012, 0.006, 0.001],
        4,
        6,
      )
    }
    b.lobe(
      tissue('#203136', { roughness: 0.12 }),
      [n * 0.19, -0.35, 0.085],
      [0.092, 0.11, 0.09],
    )
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 2.39996,
      x = Math.cos(a),
      z = Math.sin(a),
      r = 0.85 + 0.24 * Math.sin(8.1 * i)
    b.limb(
      skin,
      [
        [x * 0.13, -0.49, z * 0.13],
        [x * 0.25, -0.63, z * 0.2],
        [x * r, -0.8 - i * 0.035, z * r * 0.74],
        [x * r * 1.06, -1.36, z * r * 0.78],
        [x * r + 0.16, -3 - i * 0.07, z * r * 0.74],
        [x * r + 0.38, -4.4 - 0.45 * Math.cos(i), z * r * 0.76 + 0.33],
      ],
      [0.045, 0.044, 0.026, 0.014, 0.009, 0.002],
      6,
      24,
    )
  }
  return b.build()
}

export function angler() {
  const b = new Specimen(),
    hide = tissue('#453933', { roughness: 0.84 }),
    lip = tissue('#6d5851'),
    mouth = tissue('#211a1b'),
    tooth = tissue('#c8b590')
  pigment(hide, 1.65)
  pigment(lip, 0.83)
  const frill = tissue('#59483d', { side: T.DoubleSide })
  for (let i = 0; i < 50; i++) {
    const a = i * 2.39996,
      h = 1 - (2 * (i + 0.5)) / 50,
      r = Math.sqrt(1 - h * h),
      x = 0.05 + 0.77 * Math.cos(a) * r,
      y = 0.05 + 0.54 * h,
      z = 0.41 * Math.sin(a) * r
    const len = 0.035 + 0.07 * (0.5 + 0.5 * Math.cos(i * 3.42))
    b.limb(
      frill,
      [
        [x, y, z],
        [x + 0.017, y + len * h, z + len * r * Math.sin(a)],
        [x + 0.035, y + len * h * 1.3, z + len * r * Math.sin(a) * 1.4],
      ],
      [0.023, 0.013, 0.001],
      4,
      4,
    )
  }
  b.lobe(hide, [0.05, 0.05, 0], [0.8, 0.55, 0.42], 0.13)
  b.lobe(hide, [0.67, 0.03, 0], [0.55, 0.23, 0.19], -0.1)
  b.lobe(hide, [1.15, 0.02, 0], [0.22, 0.33, 0.05], -0.32)
  b.lobe(mouth, [-0.54, -0.08, 0.08], [0.36, 0.34, 0.37], -0.34)
  for (const n of [-1, 1]) {
    b.limb(
      lip,
      [
        [-0.45, 0.24, n * 0.28],
        [-0.79, 0.01, n * 0.21],
        [-0.81, -0.27, n * 0.14],
        [-0.46, -0.34, n * 0.27],
      ],
      [0.09, 0.046, 0.036, 0.08],
    )
    b.lobe(tissue('#a99a73'), [-0.4, 0.22, n * 0.33], [0.072, 0.07, 0.052])
    b.lobe(mouth, [-0.419, 0.23, n * 0.369], [0.042, 0.047, 0.026])
    for (let i = 0; i < 6; i++) {
      const x = -0.75 + i * 0.05
      b.limb(
        tooth,
        [
          [x, -0.29, n * 0.23],
          [x + 0.014, -0.2, n * 0.22],
          [x + 0.046, -0.12 - (i % 2) * 0.07, n * 0.21],
        ],
        [0.015, 0.009, 0.001],
        5,
        4,
      )
    }
    b.lobe(hide, [0.09, -0.17, n * 0.37], [0.24, 0.07, 0.09], -0.48)
  }
  b.limb(
    lip,
    [
      [-0.2, 0.49, 0],
      [-0.31, 0.88, 0],
      [-0.68, 1.03, 0.03],
      [-0.87, 0.74, 0.08],
    ],
    [0.041, 0.023, 0.018, 0.013],
  )
  b.lobe(
    tissue('#c8f9e1', { emissive: '#90ffe4', emissiveIntensity: 1.5 }),
    [-0.87, 0.7, 0.08],
    [0.057, 0.09, 0.053],
  )
  return b.build()
}

export function amphipod() {
  const b = new Specimen(),
    shell = tissue('#cab6a5', { roughness: 0.45 }),
    leg = tissue('#ad9180')
  for (let i = 0; i < 10; i++) {
    const t = i / 9,
      a = 0.45 + t * 2.45
    const x = -Math.cos(a) * 0.41,
      y = 0.1 + Math.sin(a) * 0.21
    b.lobe(
      shell,
      [x, y, 0],
      [0.089 - 0.035 * t, 0.113 - 0.066 * t, 0.072 - 0.03 * t],
      a - 1.6,
    )
    if (i < 8)
      for (const side of [-1, 1])
        b.limb(
          leg,
          [
            [x, y - 0.05, side * 0.04],
            [x + 0.04, y - 0.09, side * 0.09],
            [x + 0.09, 0.012, side * 0.13],
          ],
          [0.014, 0.008, 0.002],
          4,
          4,
        )
  }
  for (const n of [-1, 1])
    b.limb(
      leg,
      [
        [-0.36, 0.23, 0],
        [-0.49, 0.25, n * 0.06],
        [-0.64, 0.18, n * 0.11],
        [-0.73, 0.14, n * 0.14],
      ],
      [0.014, 0.008, 0.004, 0.001],
      4,
      7,
    )
  return b.build()
}

export function siphonophore(tide: { value: number }) {
  const body = new Specimen()
  const stem = driftingTissue(tissue('#c99d78'), tide, 0.8, 0.075)
  const bells = driftingTissue(
    tissue('#c6c9bb', {
      transparent: true,
      opacity: 0.49,
      depthWrite: false,
      roughness: 0.22,
    }),
    tide,
    0.8,
    0.075,
  )
  const strand: Point[] = []
  for (let i = 0; i < 46; i++) {
    const t = i / 45,
      a = t * 5.8,
      x = 0.82 * Math.sin(a),
      y = 0.85 - t * 2.1,
      z = 0.7 * Math.cos(a)
    strand.push([x, y, z])
    body.lobe(
      bells,
      [x + 0.035 * Math.cos(i * 2.4), y + 0.025, z],
      [0.051, 0.07, 0.043],
      a * 0.22,
    )
    if (i % 2 === 0) {
      const reach = 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(i * 2.38))
      body.limb(
        stem,
        [
          [x, y, z],
          [x + 0.05, y - 0.09, z + 0.05],
          [x + 0.055, y - reach * 0.7, z + 0.08],
          [x + 0.14, y - reach, z + 0.11],
        ],
        [0.007, 0.005, 0.004, 0.001],
        4,
        7,
      )
    }
  }
  body.limb(stem, strand, [0.025, 0.018, 0.011, 0.004], 7, 68)
  return body.build()
}
