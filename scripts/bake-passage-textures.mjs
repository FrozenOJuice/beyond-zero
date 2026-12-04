// Rebuild the periodic wind slopes and three-dimensional cloud erosion data.
import { URL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { Buffer } from 'node:buffer'
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const wrap = (v, n) => ((v % n) + n) % n
const clamp = (v) => Math.min(1, Math.max(0, v))
const ease = (v) => v * v * (3 - 2 * v)
const lerp = (a, b, v) => a + (b - a) * v
function hash(x, y, z) {
  let n =
    Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2246822519)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
function noise(x, y, z, period) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    iz = Math.floor(z)
  const fx = ease(x - ix),
    fy = ease(y - iy),
    fz = ease(z - iz)
  const row = (dy, dz) =>
    lerp(
      hash(wrap(ix, period), iy + dy, wrap(iz + dz, period)),
      hash(wrap(ix + 1, period), iy + dy, wrap(iz + dz, period)),
      fx,
    )
  return lerp(
    lerp(row(0, 0), row(1, 0), fy),
    lerp(row(0, 1), row(1, 1), fy),
    fz,
  )
}
function chunk(type, data) {
  const name = Buffer.from(type),
    block = Buffer.concat([name, data]),
    out = Buffer.alloc(12 + data.length)
  let crc = -1
  for (const b of block) {
    crc ^= b
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  out.writeUInt32BE(data.length)
  block.copy(out, 4)
  out.writeUInt32BE((crc ^ -1) >>> 0, out.length - 4)
  return out
}
function writeTexture(filename, width, height, pixels) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2
  // Each RGB row can delta-encode against its neighbor without changing
  // any optical samples. Keep the smallest lossless representation.
  let compressed = deflateSync(pixels, { level: 9 })
  const stride = 1 + width * 3
  for (const filter of [1, 2]) {
    const delta = Buffer.from(pixels)
    for (let y = 0; y < height; y++) {
      const row = y * stride
      delta[row] = filter
      for (let byte = 1; byte < stride; byte++) {
        const predecessor =
          filter === 1
            ? byte > 3
              ? pixels[row + byte - 3]
              : 0
            : y > 0
              ? pixels[row + byte - stride]
              : 0
        delta[row + byte] = pixels[row + byte] - predecessor
      }
    }
    const candidate = deflateSync(delta, { level: 9 })
    if (candidate.length < compressed.length) compressed = candidate
  }
  writeFileSync(
    new URL('../src/ocean/assets/' + filename, import.meta.url),
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', header),
      chunk('IDAT', compressed),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  )
}

// Sum periodic directional waves into a slope texture. Mipmaps can then
// average the slopes seen by a distant pixel without aliasing the surface.
const size = 320
const waves = []
for (let i = 0; i < 84; i++) {
  const angle = 0.46 + (hash(i, 21, 0) - 0.5) * 2.5
  const cycles = 2.8 * Math.pow(13, hash(i, 14, 0))
  const kx = Math.round(Math.cos(angle) * cycles),
    kz = Math.round(Math.sin(angle) * cycles)
  waves.push({
    kx,
    kz,
    phase: hash(i, 61, 0) * Math.PI * 2,
    weight: (0.48 + 0.6 * hash(i, 44, 0)) / Math.hypot(kx, kz),
  })
}
const wind = Buffer.alloc(size * (size * 3 + 1))
for (let y = 0; y < size; y++)
  for (let x = 0; x < size; x++) {
    const u = x / size,
      v = y / size
    let dx = 0,
      dz = 0
    for (const w of waves) {
      const s =
        w.weight * Math.sin(2 * Math.PI * (u * w.kx + v * w.kz) + w.phase)
      dx += w.kx * s
      dz += w.kz * s
    }
    const p = y * (size * 3 + 1) + 1 + x * 3
    wind[p] = Math.round(255 * clamp(0.5 + dx * 0.037))
    wind[p + 1] = Math.round(255 * clamp(0.5 + dz * 0.037))
    let detail = 0
    for (let j = 0; j < 4; j++) {
      const scale = 4 * 2 ** j
      detail += noise(u * scale, j + 2, v * scale, scale) * (0.52 / 2 ** j)
    }
    wind[p + 2] = Math.round(255 * clamp(detail))
  }
writeTexture('wind-detail.png', size, size, wind)

// A small isotropic turbulence volume supplies density erosion and fine
// directional light. All three coordinates wrap, including the vertical one.
const edge = 48,
  gutter = edge + 2,
  across = 8
const cells = new Float32Array(edge ** 3)
const voxel = (x, y, z) =>
  (wrap(y, edge) * edge + wrap(z, edge)) * edge + wrap(x, edge)
for (let y = 0; y < edge; y++)
  for (let z = 0; z < edge; z++)
    for (let x = 0; x < edge; x++) {
      const px = (x / edge) * 5,
        py = (y / edge) * 5,
        pz = (z / edge) * 5
      let nearest = 4
      for (let dz = -1; dz <= 1; dz++)
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const ix = Math.floor(px) + dx,
              iy = Math.floor(py) + dy,
              iz = Math.floor(pz) + dz
            const h = (k) => hash(wrap(ix, 5), wrap(iy, 5) + k, wrap(iz, 5))
            nearest = Math.min(
              nearest,
              (ix + 0.15 + 0.7 * h(1) - px) ** 2 +
                (iy + 0.15 + 0.7 * h(11) - py) ** 2 +
                (iz + 0.15 + 0.7 * h(19) - pz) ** 2,
            )
          }
      cells[voxel(x, y, z)] = clamp(1 - Math.sqrt(nearest))
    }
const atlasWidth = across * gutter,
  atlasHeight = (edge / across) * gutter
const eddies = Buffer.alloc(atlasHeight * (atlasWidth * 3 + 1))
for (let y = 0; y < edge; y++)
  for (let z = -1; z <= edge; z++)
    for (let x = -1; x <= edge; x++) {
      const xx = (y % across) * gutter + x + 1,
        yy = Math.floor(y / across) * gutter + z + 1
      const p = yy * (1 + atlasWidth * 3) + 1 + 3 * xx
      const shape = cells[voxel(x, y, z)]
      eddies[p] = Math.round(shape * 255)
      eddies[p + 1] = Math.round(
        clamp(0.5 + 1.4 * (shape - cells[voxel(x + 1, y + 1, z - 2)])) * 255,
      )
    }
writeTexture('cloud-eddies.png', atlasWidth, atlasHeight, eddies)

// ffmpeg is an authoring prerequisite only. Sample the registered coverage
// guide on a metre-spaced volume, then integrate sunlight through that volume.
const fieldSide = 160,
  fieldHeight = 40
const weather = execFileSync('ffmpeg', [
  '-v',
  'error',
  '-i',
  fileURLToPath(
    new URL('../src/ocean/assets/cloud-coverage.webp', import.meta.url),
  ),
  '-vf',
  'scale=160:160,gblur=sigma=2.1',
  '-frames:v',
  '1',
  '-f',
  'rawvideo',
  '-pix_fmt',
  'gray',
  'pipe:1',
])
const bounded = (v) => Math.min(fieldSide - 1, Math.max(0, v))
const fieldIndex = (x, y, z) =>
  (y * fieldSide + bounded(z)) * fieldSide + bounded(x)
function moisture(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z)
  const at = (u, v) => weather[bounded(v) * fieldSide + bounded(u)] / 255
  return lerp(
    lerp(at(i, j), at(i + 1, j), x - i),
    lerp(at(i, j + 1), at(i + 1, j + 1), x - i),
    z - j,
  )
}
// Sample rounded lobes in three dimensions. The broad guide locates the
// bank; lobes at successive scales break up its top, sides and underside.
function billow(x, y, z) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    iz = Math.floor(z)
  const row = (dy, dz) =>
    lerp(
      cells[voxel(ix, iy + dy, iz + dz)],
      cells[voxel(ix + 1, iy + dy, iz + dz)],
      x - ix,
    )
  return lerp(
    lerp(row(0, 0), row(1, 0), y - iy),
    lerp(row(0, 1), row(1, 1), y - iy),
    z - iz,
  )
}
const mass = new Float32Array(fieldSide * fieldSide * fieldHeight)
for (let y = 0; y < fieldHeight; y++)
  for (let z = 0; z < fieldSide; z++)
    for (let x = 0; x < fieldSide; x++) {
      const altitude = 145 + (420 * y) / (fieldHeight - 1)
      const wx = 2.7 * (noise(x * 0.079, y * 0.084, z * 0.079, 256) - 0.5)
      const wz = 2.7 * (noise(z * 0.093, y * 0.097, x * 0.093 + 29, 256) - 0.5)
      const broad = moisture(x + wx, z + wz)
      const center = 276 + 39 * broad
      const radius = 29 + 137 * broad
      const h = (altitude - center) / radius
      const structure =
        0.56 * noise(x * 0.13, y * 0.135, z * 0.13, 256) +
        0.29 * noise(x * 0.27, y * 0.28, z * 0.27, 256) +
        0.15 * noise(x * 0.58, y * 0.59, z * 0.58, 256)
      const lobes = billow(x * 0.86 + wx, y * 0.95, z * 0.86 + wz)
      const curls = billow(z * 2.28 + wz, y * 2.16 + 19, x * 2.28 + wx)
      const shell =
        0.86 -
        h * h +
        0.72 * (structure - 0.5) +
        1.26 * (lobes - 0.42) +
        0.45 * (curls - 0.42)
      mass[fieldIndex(x, y, z)] =
        ease(clamp(shell)) * clamp((broad - 0.033) * 2.3)
    }
const stride = fieldSide + 2
const volumeWidth = 8 * stride,
  volumeHeight = 5 * stride
const fieldPixels = Buffer.alloc(volumeHeight * (1 + 3 * volumeWidth))
for (let y = 0; y < fieldHeight; y++)
  for (let z = -1; z <= fieldSide; z++)
    for (let x = -1; x <= fieldSide; x++) {
      const index = fieldIndex(x, y, z),
        d = mass[index]
      let shadow = 0
      if (d > 0.001)
        for (let k = 1; k <= 18; k++) {
          const sy = y + Math.round(k * 0.33)
          if (sy >= fieldHeight) break
          shadow += mass[fieldIndex(x + Math.round(k * 0.34), sy, z - k)] * 0.18
        }
      const xx = (y % 8) * stride + x + 1,
        zz = Math.floor(y / 8) * stride + z + 1
      const p = zz * (1 + volumeWidth * 3) + 1 + 3 * xx
      fieldPixels[p] = Math.round(d * 255)
      fieldPixels[p + 1] = Math.round(Math.exp(-shadow) * 255)
    }
writeTexture('marine-bank.png', volumeWidth, volumeHeight, fieldPixels)
