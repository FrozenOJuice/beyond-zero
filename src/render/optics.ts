// Optical choreography uses visual travel. Sampling scientific meters is separate.
export function smoothRange(start: number, end: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - start) / (end - start)))
  return t * t * (3 - 2 * t)
}
export function opticalFrame(position: number) {
  const dive = Math.max(0, -position)
  const climb = Math.max(0, position)
  return {
    dive,
    climb,
    // Normalized screen height, from below the lens to above its top edge.
    waterline: -0.09 + 1.18 * smoothRange(0, 0.46, dive),
    cloud: smoothRange(0.12, 0.88, climb),
    mist: Math.sin(Math.PI * smoothRange(0.08, 0.9, climb)) ** 2,
    reef: smoothRange(0.12, 0.91, dive),
  }
}
