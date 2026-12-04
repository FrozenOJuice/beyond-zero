import * as T from 'three'

// The pedal disk stays attached. Flow deforms the upper tentacles, with a
// different phase across the oral disk and between neighboring animals.
export function anemones(sites: T.Vector3[], tide: { value: number }) {
  const pos: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const root = new T.Color('#8d6555'),
    flesh = new T.Color('#ba927d'),
    tip = new T.Color('#e9c69f')
  const color = new T.Color()
  for (let i = 0; i < 220; i++) {
    const theta = i * 2.399963,
      ring = Math.sqrt((i + 0.5) / 220),
      spread = 0.49 * ring
    const jitter = Math.sin(i * 82.113)
    const length = 0.14 + 0.15 * ring + 0.065 * jitter
    const offset = pos.length / 3,
      sides = 6,
      rings = 7
    for (let y = 0; y <= rings; y++) {
      const h = [0, 0.25, 0.52, 0.71, 0.82, 0.9, 0.97, 1][y]!
      const reach = spread + 0.16 * ring * h + 0.046 * Math.sin(h * 3.4 + i) * h
      const x = reach * Math.cos(theta),
        z = reach * Math.sin(theta)
      // Swollen end tapers to a smooth terminal cap.
      const radius =
        0.019 *
        (1 + 0.57 * Math.exp(-(((h - 0.83) / 0.13) ** 2))) *
        (y === rings ? 0.06 : y === rings - 1 ? 0.58 : 1)
      color
        .copy(root)
        .lerp(flesh, Math.min(1, h * 2))
        .lerp(tip, Math.max(0, (h - 0.6) / 0.4))
      for (let j = 0; j < sides; j++) {
        const a = (2 * Math.PI * j) / sides
        pos.push(
          x + radius * Math.cos(a),
          0.12 * (1 - ring * ring) + h * length,
          z + radius * Math.sin(a),
        )
        colors.push(color.r, color.g, color.b)
        if (y === rings) continue
        const k = offset + y * sides + j,
          n = offset + y * sides + ((j + 1) % sides)
        indices.push(k, k + sides, n, n, k + sides, n + sides)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.57,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.tide = tide
    s.vertexShader =
      'uniform float tide;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      float flex=position.y*position.y;
      transformed.x+=flex*(.85*sin(1.31*tide+2.8*position.z+instanceMatrix[3].x)+.26*sin(2.36*tide+4.7*position.x));
      transformed.z+=.42*flex*cos(.93*tide+3.1*position.x+instanceMatrix[3].z);`,
      )
  }
  const mesh = new T.InstancedMesh(geo, mat, sites.length),
    obj = new T.Object3D()
  sites.forEach((site, i) => {
    obj.position.copy(site)
    obj.rotation.set(0, i * 2.4, 0)
    obj.scale.setScalar(1.35 + 0.42 * Math.sin(i * 7.3))
    obj.updateMatrix()
    mesh.setMatrixAt(i, obj.matrix)
    mesh.setColorAt(
      i,
      new T.Color().setRGB(
        i % 3 === 0 ? 0.78 : 1,
        i % 3 === 0 ? 1 : 0.73,
        i % 3 === 0 ? 0.9 : 0.83,
      ),
    )
  })
  return mesh
}
