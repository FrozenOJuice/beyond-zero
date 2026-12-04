import * as T from 'three'

export function floorHeight(x: number, z: number) {
  const channel = x - 2 * Math.sin(z * 0.17)
  const shoulder = 1 - Math.exp(-channel * channel * 0.057)
  return (
    -16.9 +
    shoulder * (1.75 + 1.35 * Math.sin(z * 0.3 + x * 0.16)) +
    0.83 * Math.sin(x * 0.35 - z * 0.14) +
    0.3 * Math.sin(z * 0.72 + x * 0.38)
  )
}

function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

// A colony is one indexed mesh with continuous curved limbs. Each growth
// tip takes its color from the living tissue at the end of the branch.
function thicket(seed: number, near = true) {
  const rand = random(seed)
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const v = new T.Vector3(),
    n = new T.Vector3(),
    b = new T.Vector3(),
    tangent = new T.Vector3()
  const stem = new T.Color('#96633f'),
    tip = new T.Color(seed % 2 ? '#cfb7ed' : '#ffdd9b'),
    color = new T.Color()
  function branch(
    start: T.Vector3,
    end: T.Vector3,
    radius: number,
    terminal: boolean,
  ) {
    const bend = start.clone().lerp(end, 0.52)
    bend.y -= 0.08
    const path = new T.QuadraticBezierCurve3(start, bend, end)
    const rings = near ? 5 : 3,
      sides = near ? 6 : 4,
      offset = positions.length / 3
    for (let k = 0; k <= rings; k++) {
      const h = k === rings - 1 ? 0.974 : k / rings,
        p = path.getPoint(h)
      path.getTangent(h, tangent)
      n.set(0, 0, 1).cross(tangent).normalize()
      b.crossVectors(tangent, n)
      const r =
        radius *
        (1 - 0.52 * h) *
        (k === rings ? 0.06 : k === rings - 1 ? 0.81 : 1)
      color.copy(stem).lerp(tip, terminal ? Math.pow(h, 2.6) : 0.13 * h)
      for (let j = 0; j < sides; j++) {
        const angle = (j / sides) * Math.PI * 2
        v.copy(p)
          .addScaledVector(n, r * Math.cos(angle))
          .addScaledVector(b, r * Math.sin(angle))
        positions.push(v.x, v.y, v.z)
        colors.push(color.r, color.g, color.b)
        if (k === rings) continue
        const a = offset + k * sides + j,
          c = offset + k * sides + ((j + 1) % sides)
        indices.push(a, c, a + sides, c, c + sides, a + sides)
      }
    }
  }
  const arms = near ? 13 : 9
  for (let i = 0; i < arms; i++) {
    const a = i * 2.4 + rand() * 0.34,
      reach = 0.18 + 0.66 * Math.sqrt(i / arms)
    const root = new T.Vector3(
      Math.cos(a) * reach * 0.12,
      -0.07,
      Math.sin(a) * reach * 0.12,
    )
    const top = new T.Vector3(
      Math.cos(a) * reach,
      0.48 + 0.28 * rand() - 0.13 * reach,
      Math.sin(a) * reach,
    )
    branch(root, top, 0.055 + 0.017 * rand(), true)
    const fingers = near ? 7 : 4
    for (let j = 0; j < fingers; j++) {
      const h = 0.22 + 0.75 * (j / fingers),
        origin = root.clone().lerp(top, h)
      origin.y -= 0.043 * Math.sin(h * Math.PI)
      const t = a + (j % 2 ? 1 : -1) * (0.45 + rand()),
        length = 0.12 + 0.22 * rand()
      const bud = origin
        .clone()
        .add(
          new T.Vector3(
            length * Math.cos(t),
            0.19 + 0.24 * rand(),
            length * Math.sin(t),
          ),
        )
      branch(origin, bud, 0.031 + 0.015 * rand(), true)
      if (!near) continue
      const fork = origin.clone().lerp(bud, 0.53)
      branch(
        fork,
        fork
          .clone()
          .add(
            new T.Vector3(
              0.11 * Math.cos(t + 1.7),
              0.12 + 0.09 * rand(),
              0.11 * Math.sin(t + 1.7),
            ),
          ),
        0.025,
        true,
      )
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// Whorls grow out of a common attachment, with a thin illuminated lip.
function scrollCoral(seed: number) {
  const rand = random(seed),
    p: number[] = [],
    colors: number[] = [],
    idx: number[] = []
  const color = new T.Color(),
    base = new T.Color('#995936'),
    lip = new T.Color('#eac482')
  for (let l = 0; l < 9; l++) {
    const phase = l * 2.4,
      w = 0.33 + rand() * 0.36,
      ox = l ? Math.cos(phase) * 0.39 : 0,
      oz = l ? Math.sin(phase) * 0.39 : 0
    const offset = p.length / 3,
      segments = 46,
      rings = 8
    for (let j = 0; j <= rings; j++)
      for (let i = 0; i <= segments; i++) {
        const h = j / rings,
          a = (2 * Math.PI * i) / segments
        const fold =
          0.11 * Math.sin(a * 5 + phase) +
          0.085 * Math.sin(a * 3 - phase) +
          0.033 * Math.sin(a * 11 + phase)
        const r = w * (0.14 + 0.86 * h) * (1 + fold * h)
        p.push(
          ox + Math.cos(a) * r,
          0.04 +
            0.11 * (1 - l / 9) +
            h * (0.26 + 0.17 * Math.cos(a - phase) + fold) +
            0.11 * h * h,
          oz + Math.sin(a) * r,
        )
        color
          .copy(base)
          .multiplyScalar(0.48 + 0.54 * h)
          .lerp(lip, 0.58 * h ** 9)
        colors.push(color.r, color.g, color.b)
        if (j === rings || i === segments) continue
        const q = offset + j * (segments + 1) + i
        idx.push(
          q,
          q + 1,
          q + segments + 1,
          q + 1,
          q + segments + 2,
          q + segments + 1,
        )
      }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function coralMaterial(
  tide: { value: number },
  texture: T.Texture,
  brain = false,
) {
  const mat = new T.MeshStandardMaterial({
    roughness: 0.91,
    vertexColors: !brain,
    side: T.DoubleSide,
  })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.tide = tide
    shader.uniforms.skinAtlas = { value: texture }
    shader.vertexShader =
      'varying vec3 tissue;varying vec3 site;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\ntissue=position;site=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 tissue;varying vec3 site;uniform float tide;uniform sampler2D skinAtlas;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    ${
      brain
        ? `
      vec2 skinUv=vec2(.215,.701)+.081*(tissue.xz+.29*tissue.y*vec2(.73,-.58));
      vec3 flesh=texture2D(skinAtlas,skinUv).rgb;
      diffuseColor.rgb=flesh*(.76+diffuseColor.rgb*.75);
    `
        : `
      vec2 skinUv=vec2(.80,.85)+.047*sin(tissue.xz*7.+tissue.y*vec2(6.,-4.));
      float pore=dot(texture2D(skinAtlas,skinUv).rgb,vec3(.25,.60,.15));
      diffuseColor.rgb*=.60+1.4*sqrt(pore);
    `
    }
    float focus=abs(sin(site.x*1.31+sin(site.z*1.85+tide*.66))+sin(site.z*1.58+site.x*.37-tide*.57));
    diffuseColor.rgb*=.92+.46*exp(-focus*8.);
    `,
      )
  }
  mat.customProgramCacheKey = () =>
    brain ? 'massive-coral' : 'branching-coral'
  return mat
}

export function makeColonies(tide: { value: number }, texture: T.Texture) {
  const rand = random(1741),
    group = new T.Group(),
    dummy = new T.Object3D()
  const tissue = coralMaterial(tide, texture),
    brain = coralMaterial(tide, texture, true)
  const sphere = new T.SphereGeometry(1, 30, 19),
    pos = sphere.attributes.position!
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const r =
      1 +
      0.11 * Math.sin(x * 5 + z * 2) * Math.cos(z * 4 - y * 2) +
      0.034 * Math.sin(z * 11 + y * 5)
    pos.setXYZ(i, r * x, r * y, r * z)
  }
  sphere.computeVertexNormals()
  const shapes = [
    thicket(331),
    thicket(246),
    scrollCoral(431),
    sphere,
    thicket(54, false),
  ]
  const meshes = shapes.map(
    (g, i) => new T.InstancedMesh(g, i === 3 ? brain : tissue, 300),
  )
  const counts = [0, 0, 0, 0, 0]
  const fanSites = [
    [2.1, -10.7],
    [-4.5, -12.8],
    [5.8, -6.3],
    [-2.8, -5.1],
    [3.9, -17.1],
  ].map(([x, z]) => new T.Vector3(x!, floorHeight(x!, z!) - 0.09, z!))
  const roots: { x: number; z: number; r: number }[] = []
  const normal = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  // Unequal patches follow a reef spur and leave sand between neighboring heads.
  for (let i = 0; i < 135; i++) {
    const x = (rand() - 0.5) * 54,
      z = 13 - rand() * 48
    if (Math.abs(x - 2 * Math.sin(z * 0.17)) < 1.7) continue
    const kind = rand(),
      size = 0.66 + rand() * 0.85
    if (i % 3 === 0) fanSites.push(new T.Vector3(x, floorHeight(x, z) - 0.1, z))
    const neighbors = 3 + Math.floor(rand() * 4)
    for (let j = 0; j < neighbors; j++) {
      const px = x + (rand() - 0.5) * 4.3,
        pz = z + (rand() - 0.5) * 4.3
      const pick = rand() > 0.68 ? rand() : kind
      let k = pick < 0.21 ? 0 : pick < 0.42 ? 1 : pick < 0.7 ? 2 : 3
      if (k < 2 && Math.hypot(px, pz + 5) > 12) k = 4
      const mesh = meshes[k]!,
        index = counts[k]!
      const scale = size * (0.45 + rand() * 0.81)
      const radius = scale * (k === 3 ? 0.88 : 0.65)
      if (
        roots.some(
          (root) =>
            Math.hypot(root.x - px, root.z - pz) < (root.r + radius) * 0.91,
        )
      )
        continue
      roots.push({ x: px, z: pz, r: radius })
      dummy.position.set(px, floorHeight(px, pz) - (k === 3 ? 0.19 : 0.07), pz)
      normal
        .set(
          floorHeight(px - 0.1, pz) - floorHeight(px + 0.1, pz),
          0.2,
          floorHeight(px, pz - 0.1) - floorHeight(px, pz + 0.1),
        )
        .normalize()
      dummy.quaternion.setFromUnitVectors(up, normal)
      dummy.rotateY(rand() * Math.PI * 2)
      dummy.scale.set(
        scale * (0.88 + rand() * 0.32),
        scale * (k === 3 ? 0.49 + rand() * 0.21 : 0.86 + rand() * 0.25),
        scale,
      )
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
      const tint =
        k === 3
          ? new T.Color().setHSL(
              0.074 + rand() * 0.095,
              0.32 + rand() * 0.21,
              0.37 + rand() * 0.16,
              T.SRGBColorSpace,
            )
          : new T.Color().setRGB(
              0.76 + rand() * 0.24,
              0.74 + rand() * 0.2,
              0.72 + rand() * 0.24,
            )
      mesh.setColorAt(index, tint)
      counts[k] = index + 1
    }
  }
  meshes.forEach((m, i) => {
    m.count = counts[i]!
    group.add(m)
  })
  return {
    group,
    fanSites,
    dispose() {
      meshes.forEach((m) => {
        m.geometry.dispose()
        m.dispose()
      })
      brain.dispose()
      tissue.dispose()
    },
  }
}
