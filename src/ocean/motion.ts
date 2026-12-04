// Travel coordinate is signed and compressed. The transect maps it independently to optical positions and physical depths.
import { flightAim, planetaryPace, summit, viewpoint } from '../sky/route'
import { ease, heightAt, laneX, laneY, laneZ, lowestTravel } from './transect'
import { floorHeight } from './bathymetry'
export { heightAt } from './transect'
export const clamp = (v: number, a: number, b: number) =>
  Math.max(a, Math.min(b, v))
export const reefLift = (q: number) =>
  1 + 1.45 * ease(3, 8, -q) * (1 - ease(12, 18, -q))

type AreaFlight = {
  from: number
  to: number
  elapsed: number
  duration: number
}

export function createFlight() {
  return {
    q: 0,
    impulse: 0,
    velocity: 0,
    held: 0,
    areaFlight: null as AreaFlight | null,
    returning: 0,
    looking: false,
    yaw: 0,
    pitch: 0,
    glanceX: 0,
    glanceY: 0,
    time: 0,
    heading: 0,
    tilt: -0.035,
    reduced: false,
    paused: false,
    observing: false,
    surveyLight: true,
  }
}
export type Flight = ReturnType<typeof createFlight>
export function travelTo(f: Flight, target: number) {
  const q = clamp(target, lowestTravel, summit)
  if (!f.looking && (q > 28 || q < -3)) {
    const retain = Math.exp(-Math.abs(q - f.q) * (q > 28 ? 1.8 : 0.48))
    f.yaw = Math.atan2(Math.sin(f.yaw), Math.cos(f.yaw)) * retain
    f.pitch *= retain
  }
  f.q = q
}

export function flyToArea(f: Flight, target: number) {
  const to = clamp(target, lowestTravel, summit)
  const distance = Math.abs(to - f.q)
  f.areaFlight = null
  f.returning = to < f.q ? 1 : 0
  f.velocity = 0
  f.impulse = 0
  f.held = 0
  f.yaw = 0
  f.pitch = 0
  f.glanceX = 0
  f.glanceY = 0
  if (f.reduced || distance === 0) {
    travelTo(f, to)
    return
  }
  f.areaFlight = {
    from: f.q,
    to,
    elapsed: 0,
    duration: clamp(0.85 + distance * 0.04, 1, 5.6),
  }
}

function advanceThrust(f: Flight, dt: number) {
  const decay = Math.exp(-4.8 * dt)
  f.velocity +=
    (f.impulse + f.held * 3.3 - f.velocity) * (1 - Math.exp(-8.2 * dt))
  // Give the lens time to pass through individual crests even under sustained thrust.
  const waterSpeed =
    0.13 +
    0.87 * (1 - Math.exp(-Math.abs(heightAt(Math.min(f.q, 12.12))) * 0.48))
  const shelf = -f.q - 10
  const descentPace = 1 - 0.55 * ease(-2, 2, shelf) * (1 - ease(10, 20, shelf))
  const pace = f.velocity > 0 ? reefLift(f.q) : descentPace
  if (Math.abs(f.velocity) > 0.1 || f.held)
    f.returning +=
      ((f.velocity < 0 ? 1 : 0) - f.returning) * (1 - Math.exp(-2 * dt))
  // Save most of the reentry boost for the descent below the ISS.
  const reentry =
    f.returning *
    ease(2, 10, f.q) *
    (1 - ease(38, 46, f.q)) *
    (1 - 0.8 * ease(28, 33, f.q))
  const flybyPace = 1 - 0.53 * ease(31, 35, f.q) * (1 - ease(47, 51, f.q))
  const transferPace = planetaryPace(f.q)
  const stationPace = 1 - 0.7 * ease(29, 31, f.q) * (1 - ease(33.4, 34.8, f.q))
  travelTo(
    f,
    f.q +
      f.velocity *
        dt *
        waterSpeed *
        pace *
        (flybyPace + 0.85 * reentry) *
        transferPace *
        stationPace,
  )
  f.impulse *= decay
}

export function advance(f: Flight, dt: number) {
  if (f.paused) {
    if (f.observing && !f.reduced) f.time += dt
    return
  }
  const flight = f.areaFlight
  if (flight && !f.held) {
    flight.elapsed += dt
    if (f.reduced || flight.elapsed >= flight.duration) {
      travelTo(f, flight.to)
      f.areaFlight = null
    } else {
      const progress = ease(0, flight.duration, flight.elapsed)
      travelTo(f, flight.from + (flight.to - flight.from) * progress)
    }
  } else {
    f.areaFlight = null
    advanceThrust(f, dt)
  }
  if (!f.reduced) f.time += dt
  const follow = f.reduced ? 1 : 1 - Math.exp(-5 * dt)
  const lunarApproach = ease(35, 40, f.q) * (1 - ease(44.2, 46, f.q))
  const earthward = f.returning * ease(32, 34, f.q) * (1 - ease(41, 46, f.q))
  const aim = flightAim(f.q, f.time, f.returning)
  const s = Math.max(0, -f.q - 10)
  const oceanGuide = ease(2, 8, -f.q)
  const x = laneX(s),
    z = laneZ(s)
  const ahead = s + 1.8
  const wallX = laneX(ahead) - 10
  const wallZ = laneZ(ahead)
  const uphill = Math.max(0, s - 3.3)
  const uphillX = laneX(uphill) - 13
  const uphillZ = laneZ(uphill)
  const downhillBearing = Math.atan2(wallX - x, z - wallZ)
  const uphillBearing = Math.atan2(uphillX - x, z - uphillZ) * ease(0, 4, s)
  const bearing =
    (aim?.yaw ?? 0) * (aim?.weight ?? 0) +
    oceanGuide *
      (downhillBearing * f.returning + uphillBearing * (1 - f.returning))
  const turn = f.yaw + f.glanceX + bearing - f.heading
  f.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * follow
  const elevation = heightAt(Math.min(f.q, 12.12))
  // A deliberate vertical look takes precedence over the travel tilt.
  const look = clamp(f.pitch + f.glanceY, -Math.PI / 2, Math.PI / 2)
  const assist = 1 - Math.min(1, Math.abs(look) / (Math.PI / 2))
  const travelTilt =
    -0.035 -
    clamp(elevation / 100, 0, 0.54) * (1 - ease(31, 49, f.q)) +
    clamp(f.velocity * 0.11, -0.42, 0.15) +
    0.7 * lunarApproach -
    0.65 * ease(32, 33.5, f.q) * (1 - ease(34, 39, f.q)) -
    0.28 * ease(43, 45, f.q) * (1 - ease(47, 51, f.q))
  let framing = travelTilt
  if (oceanGuide > 0) {
    const eyeY = s > 0 ? laneY(s) : elevation
    const wallAngle = Math.atan2(
      floorHeight(wallX, wallZ) - eyeY,
      Math.hypot(wallX - x, wallZ - z),
    )
    const uphillAngle = Math.atan2(
      floorHeight(uphillX, uphillZ) - eyeY,
      Math.hypot(uphillX - x, uphillZ - z),
    )
    // Frame open water above the rising flank, with rock in the lower view.
    const uphillTilt = clamp(uphillAngle + 0.24, 0.12, 0.48)
    const pitch =
      clamp(wallAngle, -1.18, -0.72) * f.returning +
      uphillTilt * (1 - f.returning)
    framing += (pitch - framing) * oceanGuide
  }
  if (earthward > 0) {
    const eye = viewpoint(f.q)
    framing +=
      (Math.atan2(-eye.y, Math.hypot(eye.x, eye.z)) - framing) * earthward
  }
  if (aim) framing += (aim.pitch - framing) * aim.weight
  f.tilt += (look + framing * assist - f.tilt) * follow
}
