// Travel coordinate is signed and compressed. Scene geometry and the instrument use metres.
export const heightAt = (q: number) =>
  q < 0 ? 1.5 + 17 * Math.expm1(q / 5) : 1.5 + 7 * Math.expm1(q / 2)
export const clamp = (v: number, a: number, b: number) =>
  Math.max(a, Math.min(b, v))
export function createFlight() {
  return {
    q: 0,
    impulse: 0,
    velocity: 0,
    held: 0,
    yaw: 0,
    pitch: 0,
    glanceX: 0,
    glanceY: 0,
    time: 0,
    heading: 0,
    tilt: -0.035,
    reduced: false,
    paused: false,
  }
}
export type Flight = ReturnType<typeof createFlight>
export function advance(f: Flight, dt: number) {
  if (f.paused) return
  const decay = Math.exp(-4.2 * dt)
  f.velocity +=
    (f.impulse + f.held * 3.3 - f.velocity) * (1 - Math.exp(-7 * dt))
  // Give the lens time to pass through individual crests even under sustained thrust.
  const waterSpeed =
    0.13 + 0.87 * (1 - Math.exp(-Math.abs(heightAt(f.q)) * 0.48))
  f.q = clamp(f.q + f.velocity * dt * waterSpeed, -13, 10)
  f.impulse *= decay
  if (!f.reduced) f.time += dt
  const follow = f.reduced ? 1 : 1 - Math.exp(-5 * dt)
  f.heading += (f.yaw + f.glanceX - f.heading) * follow
  const elevation = heightAt(f.q)
  // A deliberate vertical look takes precedence over the travel tilt.
  const look = clamp(f.pitch + f.glanceY, -Math.PI / 2, Math.PI / 2)
  const assist = 1 - Math.min(1, Math.abs(look) / (Math.PI / 2))
  const travelTilt =
    -0.035 -
    clamp(elevation / 100, 0, 0.54) +
    clamp(f.velocity * 0.11, -0.42, 0.15)
  f.tilt += (look + travelTilt * assist - f.tilt) * follow
}
