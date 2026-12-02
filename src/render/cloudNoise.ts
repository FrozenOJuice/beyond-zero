import { DataTexture, RedFormat, RepeatWrapping, LinearFilter } from 'three'
// Periodic, deterministic density field. Shared by all cloud samples in one draw.
const size = 128
let density: Uint8Array<ArrayBuffer> | undefined
function sampleDensity() {
  const data = new Uint8Array(size * size)
  const lattice = (x: number, y: number, grid: number) => {
    const v =
      Math.sin((x % grid) * 127.1 + (y % grid) * 311.7 + 19.3) * 43758.5453
    return v - Math.floor(v)
  }
  const sample = (x: number, y: number, g: number) => {
    const u = (x * g) / size,
      v = (y * g) / size,
      i = Math.floor(u),
      j = Math.floor(v)
    const a = u - i,
      b = v - j,
      fx = a * a * (3 - 2 * a),
      fy = b * b * (3 - 2 * b)
    const lo = lattice(i, j, g) * (1 - fx) + lattice(i + 1, j, g) * fx
    const hi = lattice(i, j + 1, g) * (1 - fx) + lattice(i + 1, j + 1, g) * fx
    return lo * (1 - fy) + hi * fy
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      data[y * size + x] = Math.round(
        255 *
          (0.5 * sample(x, y, 4) +
            0.3 * sample(x, y, 8) +
            0.14 * sample(x, y, 16) +
            0.06 * sample(x, y, 32)),
      )
  return data
}
export function cloudNoise() {
  // Only the 16 KiB scalar field survives travel. Each pass owns its GPU texture.
  density ??= sampleDensity()
  const texture = new DataTexture(density, size, size, RedFormat)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.minFilter = texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}
