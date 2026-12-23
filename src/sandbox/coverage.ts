/**
 * Which ground the camera can picture in daylight during the first day, and how near the spacecraft comes to one place.
 *
 * The map is a grid of how far each point stays from the nearest daylight pass, in camera reaches, which the globe
 * draws as the swath. The distance to one place is what the page uses to explain a missed view.
 */
import { DEG, EARTH_RADIUS_KM, EARTH_ROTATION_RAD_S, LIMITS, MISSION_START } from './constants.ts'
import type { MissionResult, Place } from './mission.ts'
import { sunElevation } from './mission.ts'
import { groundAngleForLook, groundDirection } from './orbit.ts'

export const REACH_WIDTH = 720
export const REACH_HEIGHT = 360
/** Grid value at the edge of the camera's reach. Values run from 0 (straight below a pass) to 255 (out of reach). */
export const REACH_EDGE = 128

/** Ground angle the camera covers to either side of the track, radians. */
export const cameraReach = (altitudeKm: number) => groundAngleForLook(altitudeKm, LIMITS.offNadirDeg * DEG)
export const cameraReachKm = (altitudeKm: number) => cameraReach(altitudeKm) * EARTH_RADIUS_KM

const CELL = Math.PI / REACH_HEIGHT
const cosines = (count: number, from: number) => Float64Array.from({ length: count }, (_, i) => Math.cos(from + (i + 0.5) * CELL))
const LAT_COS = cosines(REACH_HEIGHT, -Math.PI / 2), LAT_SIN = cosines(REACH_HEIGHT, -Math.PI)
const LON_COS = cosines(REACH_WIDTH, -Math.PI), LON_SIN = cosines(REACH_WIDTH, -1.5 * Math.PI)

export function daylightReach(result: MissionResult, into = new Uint8Array(REACH_WIDTH * REACH_HEIGHT)) {
  into.fill(255)
  const { states, count, stepS } = result.track
  const reach = cameraReach(result.mission.design.altitudeKm), scale = REACH_EDGE / reach
  const beside = reach + 2.5 * CELL
  const sinSun = Math.sin(LIMITS.sunElevationDeg * DEG), sun = result.sun
  const stride = Math.max(1, Math.round(60 / stepS))
  for (let i = 0; i < count; i += stride) {
    const o = i * 6, turn = result.greenwich + EARTH_ROTATION_RAD_S * i * stepS, c = Math.cos(turn), s = Math.sin(turn)
    const r = Math.hypot(states[o], states[o + 1], states[o + 2])
    // Straight below the spacecraft, along its ground track and across it, in the frame that turns with the Earth.
    const nx = (states[o] * c + states[o + 1] * s) / r, ny = (states[o + 1] * c - states[o] * s) / r, nz = states[o + 2] / r
    const sx = sun[0] * c + sun[1] * s, sy = sun[1] * c - sun[0] * s, sz = sun[2]
    let ax = states[o + 3] * c + states[o + 4] * s + EARTH_ROTATION_RAD_S * r * ny
    let ay = states[o + 4] * c - states[o + 3] * s - EARTH_ROTATION_RAD_S * r * nx
    let az = states[o + 5]
    const climb = ax * nx + ay * ny + az * nz
    ax -= climb * nx; ay -= climb * ny; az -= climb * nz
    const speed = Math.hypot(ax, ay, az), halfStep = (speed / r) * (stride * stepS * 0.5)
    const radius = Math.hypot(beside, halfStep), cosRadius = Math.cos(radius)
    if (nx * sx + ny * sy + nz * sz < sinSun - radius) continue
    ax /= speed; ay /= speed; az /= speed
    const wx = ny * az - nz * ay, wy = nz * ax - nx * az, wz = nx * ay - ny * ax

    const latitude = Math.asin(nz), sinRadius = Math.sin(radius)
    const middle = Math.floor((Math.atan2(ny, nx) + Math.PI) / CELL)
    const first = Math.max(0, Math.floor((latitude - radius + Math.PI / 2) / CELL))
    const last = Math.min(REACH_HEIGHT - 1, Math.ceil((latitude + radius + Math.PI / 2) / CELL))
    for (let row = first; row <= last; row++) {
      const cl = LAT_COS[row], sl = LAT_SIN[row], wide = sinRadius / cl
      const half = wide >= 1 ? REACH_WIDTH / 2 - 1 : Math.min(REACH_WIDTH / 2 - 1, Math.ceil(Math.asin(wide) / CELL))
      const base = row * REACH_WIDTH, sunHere = sl * sz, belowHere = sl * nz, alongHere = sl * az, acrossHere = sl * wz
      for (let k = middle - half; k <= middle + half; k++) {
        const column = k < 0 ? k + REACH_WIDTH : k >= REACH_WIDTH ? k - REACH_WIDTH : k
        const px = cl * LON_COS[column], py = cl * LON_SIN[column]
        if (px * nx + py * ny + belowHere < cosRadius || px * sx + py * sy + sunHere < sinSun) continue
        const along = Math.max(0, Math.abs(px * ax + py * ay + alongHere) - halfStep), across = px * wx + py * wy + acrossHere
        const value = Math.sqrt(along * along + across * across) * scale
        if (value < into[base + column]) into[base + column] = value
      }
    }
  }
  return into
}

/** The nearest the ground track comes to a place in the first day, in daylight and at any hour, kilometres. */
export function nearestPass(result: MissionResult, place: Place, startMs = MISSION_START) {
  const { states, count, stepS } = result.track
  const p = groundDirection(place.latitude, place.longitude)
  let daylight = Infinity, any = Infinity, before = -2, previous = -2
  for (let i = 0; i <= count; i++) {
    let dot = -2
    if (i < count) {
      const o = i * 6, turn = result.greenwich + EARTH_ROTATION_RAD_S * i * stepS, c = Math.cos(turn), s = Math.sin(turn)
      const r = Math.hypot(states[o], states[o + 1], states[o + 2])
      dot = ((states[o] * c + states[o + 1] * s) * p[0] + (states[o + 1] * c - states[o] * s) * p[1] + states[o + 2] * p[2]) / r
    }
    if (previous > before && previous >= dot && i > 1) {
      // Closest point between samples, from the parabola through three of them.
      const bend = before - 2 * previous + dot
      const peak = i < count && bend < 0 ? previous - (before - dot) ** 2 / (8 * bend) : previous
      const km = Math.acos(Math.min(1, peak)) * EARTH_RADIUS_KM
      any = Math.min(any, km)
      if (km < daylight && sunElevation(place, startMs + (i - 1) * stepS * 1000) >= LIMITS.sunElevationDeg) daylight = km
    }
    before = previous
    previous = dot
  }
  return { daylight, any }
}
