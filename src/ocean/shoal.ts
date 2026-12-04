import * as T from 'three'

// A fusiform body has thickness from above. The fork, paired pectorals and
// dorsal fin share the tail's local coordinates for GPU body flexion.
function swimmer(warm: boolean) {
  const p: number[] = [],
    c: number[] = [],
    idx: number[] = []
  const back = new T.Color(warm ? '#fa7139' : '#1e9bb2')
  const belly = new T.Color(warm ? '#ffc875' : '#d0dfc5')
  const fin = new T.Color(warm ? '#d77979' : '#76acaa'),
    col = new T.Color()
  function vertex(x: number, y: number, z: number, color: T.Color) {
    p.push(x, y, z)
    c.push(color.r, color.g, color.b)
    return p.length / 3 - 1
  }
  const profile = [
    [-0.38, 0.025],
    [-0.28, 0.085],
    [-0.15, 0.17],
    [0.02, 0.205],
    [0.19, 0.19],
    [0.31, 0.128],
    [0.4, 0.046],
    [0.43, 0.008],
  ]
  const sides = 12
  profile.forEach(([x, r], i) => {
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2
      col.copy(belly).lerp(back, 0.47 + 0.44 * Math.cos(a))
      vertex(x!, r! * Math.cos(a), r! * 0.53 * Math.sin(a), col)
      if (i === profile.length - 1) continue
      const n = i * sides + j,
        k = i * sides + ((j + 1) % sides)
      idx.push(n, k, n + sides, k, k + sides, n + sides)
    }
  })
  const triangle = (a: number[], b: number[], d: number[], color: T.Color) => {
    idx.push(...[a, b, d].map((v) => vertex(v[0]!, v[1]!, v[2]!, color)))
  }
  for (const side of [-1, 1]) {
    triangle(
      [-0.35, 0, 0],
      [-0.6, 0.17 * side, 0.012],
      [-0.48, 0.015 * side, 0],
      fin,
    )
    triangle(
      [0.12, 0.01, 0.08 * side],
      [0.02, -0.11, 0.17 * side],
      [-0.04, -0.06, 0.09 * side],
      fin,
    )
    const eye = new T.Color('#182f38'),
      rim = new T.Color('#f2c877')
    for (let j = 0; j < 9; j++) {
      const a = (2 * Math.PI * j) / 9,
        b = (2 * Math.PI * (j + 1)) / 9
      for (const [radius, tint, depth] of [
        [0.037, rim, 0.081],
        [0.023, eye, 0.084],
      ] as const) {
        triangle(
          [0.27, 0.042, depth * side],
          [
            0.27 + radius * Math.cos(a),
            0.042 + radius * Math.sin(a),
            depth * side,
          ],
          [
            0.27 + radius * Math.cos(b),
            0.042 + radius * Math.sin(b),
            depth * side,
          ],
          tint,
        )
      }
    }
  }
  triangle([0.16, 0.152, 0], [-0.09, 0.27, 0], [-0.29, 0.073, 0], fin)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export function school(warm: boolean, count: number, tide: { value: number }) {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    metalness: 0.1,
    roughness: 0.48,
  })
  material.onBeforeCompile = (s) => {
    s.uniforms.tide = tide
    s.vertexShader =
      'uniform float tide;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      float tail=clamp(.31-position.x,0.,1.);
      transformed.z+=.18*tail*tail*sin(tide*9.2+position.x*8.+instanceMatrix[3].z*1.7);`,
      )
  }
  const mesh = new T.InstancedMesh(swimmer(warm), material, count)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return mesh
}
