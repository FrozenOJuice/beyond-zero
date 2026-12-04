import { floorHeight } from './bathymetry'

// Each tile covers 48 optical metres. Adjacent tiles sample identical edge
// positions and normals, including when re-requested on the return journey.
self.onmessage = (event: MessageEvent<[number, number]>) => {
  const [column, row] = event.data,
    steps = 32,
    side = steps + 1
  const positions = new Float32Array(side * side * 3),
    normals = new Float32Array(positions.length)
  const heights = new Float32Array((side + 2) ** 2)
  const stride = side + 2
  for (let j = -1; j <= side; j++)
    for (let i = -1; i <= side; i++) {
      heights[(j + 1) * stride + i + 1] = floorHeight(
        column * 48 + i * 1.5,
        row * 48 + j * 1.5,
      )
    }
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const k = (j * side + i) * 3,
        h = (j + 1) * stride + i + 1
      positions[k] = column * 48 + i * 1.5
      positions[k + 1] = heights[h]!
      positions[k + 2] = row * 48 + j * 1.5
      const nx = heights[h - 1]! - heights[h + 1]!,
        nz = heights[h - stride]! - heights[h + stride]!,
        len = Math.hypot(nx, 3, nz)
      normals[k] = nx / len
      normals[k + 1] = 3 / len
      normals[k + 2] = nz / len
    }
  self.postMessage(
    { column, row, positions, normals },
    { transfer: [positions.buffer, normals.buffer] },
  )
}
