/**
 * Orbit, Sun and Earth rotation: the first-order physics under the mission sandbox.
 *
 * Gravity is two-body plus J2, integrated with fourth-order Runge–Kutta, which is what IkirereSim integrates before
 * it adds drag and thrust. The Sun and the Greenwich angle come from the same low-precision almanac formulas.
 * Every function is pure. Units: kilometres, seconds, radians unless a name says degrees.
 */
import { DEG, EARTH_RADIUS_KM, EARTH_ROTATION_RAD_S, J2, MU, SECONDS_PER_DAY, TAU, TROPICAL_YEAR_DAYS } from './constants.ts'

export type Vec3 = [number, number, number]

const wrap = (angle: number) => ((angle % TAU) + TAU) % TAU

/** Days since 2000 January 1, 12:00 UTC. */
export const daysSinceJ2000 = (utcMs: number) => utcMs / 86400000 - 10957.5

/** Greenwich sidereal angle. */
export const greenwichAngle = (utcMs: number) => wrap((280.46061837 + 360.98564736629 * daysSinceJ2000(utcMs)) * DEG)

/** Unit vector from the Earth to the Sun, in the inertial frame. */
export function sunDirection(utcMs: number): Vec3 {
  const d = daysSinceJ2000(utcMs)
  const g = (357.528 + 0.9856003 * d) * DEG
  const longitude = (280.46 + 0.9856474 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * DEG
  const obliquity = (23.439 - 0.0000004 * d) * DEG
  return [Math.cos(longitude), Math.cos(obliquity) * Math.sin(longitude), Math.sin(obliquity) * Math.sin(longitude)]
}

/** Right ascension of the mean Sun, which is what local mean solar time is counted from. */
export const meanSunRightAscension = (utcMs: number) => wrap((280.46 + 0.9856474 * daysSinceJ2000(utcMs)) * DEG)

/** Kepler period of a circular orbit, seconds. */
export const orbitalPeriod = (altitudeKm: number) => TAU * Math.sqrt((EARTH_RADIUS_KM + altitudeKm) ** 3 / MU)

/** Secular drift of the ascending node caused by the Earth's flattening, radians per second. */
export function nodalDrift(altitudeKm: number, inclination: number) {
  const a = EARTH_RADIUS_KM + altitudeKm
  return -1.5 * Math.sqrt(MU / a ** 3) * J2 * (EARTH_RADIUS_KM / a) ** 2 * Math.cos(inclination)
}

/** The inclination whose nodal drift follows the Sun, in degrees. NaN where no such orbit exists. */
export function sunSynchronousInclinationDeg(altitudeKm: number) {
  const a = EARTH_RADIUS_KM + altitudeKm
  const sunRate = TAU / (TROPICAL_YEAR_DAYS * SECONDS_PER_DAY)
  return Math.acos(-sunRate / (1.5 * Math.sqrt(MU / a ** 3) * J2 * (EARTH_RADIUS_KM / a) ** 2)) / DEG
}

/** Longest possible eclipse of a circular orbit under a cylindrical shadow, seconds. */
export const longestEclipse = (altitudeKm: number) =>
  (orbitalPeriod(altitudeKm) * Math.asin(EARTH_RADIUS_KM / (EARTH_RADIUS_KM + altitudeKm))) / Math.PI

/**
 * Where the orbit plane stands at the start.
 *
 * The plane is turned until its southbound arc crosses the target's latitude at the given local solar time, so the
 * Sun stands well over the target whatever inclination is chosen. An orbit that never climbs to that latitude is
 * placed with its nearest point there instead.
 */
export function ascendingNodeFor(utcMs: number, inclination: number, targetLatitude: number, localHour: number) {
  const reach = Math.max(-1, Math.min(1, Math.sin(targetLatitude) / Math.max(1e-9, Math.sin(inclination))))
  const u = Math.PI - Math.asin(reach)
  const alongEquator = Math.atan2(Math.cos(inclination) * Math.sin(u), Math.cos(u))
  return wrap(meanSunRightAscension(utcMs) + (localHour - 12) * 15 * DEG - alongEquator)
}

export interface Trajectory {
  /** x, y, z, vx, vy, vz of every sample, in the inertial frame. */
  states: Float64Array
  stepS: number
  count: number
}

/** Fly a circular orbit from its ascending node (plus an offset) with J2 gravity. */
export function flyOrbit(altitudeKm: number, inclination: number, node: number, argumentOfLatitude: number, durationS: number, stepS: number): Trajectory {
  const count = Math.floor(durationS / stepS) + 1
  const states = new Float64Array(count * 6)
  const a = EARTH_RADIUS_KM + altitudeKm
  const speed = Math.sqrt(MU / a)
  const cu = Math.cos(argumentOfLatitude), su = Math.sin(argumentOfLatitude)
  const ci = Math.cos(inclination), si = Math.sin(inclination)
  const cn = Math.cos(node), sn = Math.sin(node)
  let x = a * (cn * cu - sn * su * ci), y = a * (sn * cu + cn * su * ci), z = a * su * si
  let vx = speed * (-cn * su - sn * cu * ci), vy = speed * (-sn * su + cn * cu * ci), vz = speed * cu * si
  states.set([x, y, z, vx, vy, vz], 0)
  fly(states, 1, count, stepS)
  return { states, stepS, count }
}

/** Continue a trajectory from its last sample. */
export function continueOrbit(from: Trajectory, durationS: number, stepS: number): Trajectory {
  const count = Math.floor(durationS / stepS) + 1
  const states = new Float64Array(count * 6)
  states.set(from.states.subarray((from.count - 1) * 6, from.count * 6), 0)
  fly(states, 1, count, stepS)
  return { states, stepS, count }
}

/** Fourth-order Runge–Kutta over J2 gravity, written flat because it runs on every slider movement. */
function fly(states: Float64Array, first: number, count: number, h: number) {
  const k = 1.5 * J2 * MU * EARTH_RADIUS_KM * EARTH_RADIUS_KM
  let o = (first - 1) * 6
  let x = states[o], y = states[o + 1], z = states[o + 2], vx = states[o + 3], vy = states[o + 4], vz = states[o + 5]
  const half = h / 2, sixth = h / 6
  for (let i = first; i < count; i++) {
    let r2 = x * x + y * y + z * z, r = Math.sqrt(r2), g = -MU / (r2 * r), j = k / (r2 * r2 * r), q = (5 * z * z) / r2
    const ax1 = x * (g + j * (q - 1)), ay1 = y * (g + j * (q - 1)), az1 = z * (g + j * (q - 3))

    let px = x + half * vx, py = y + half * vy, pz = z + half * vz
    const vx2 = vx + half * ax1, vy2 = vy + half * ay1, vz2 = vz + half * az1
    r2 = px * px + py * py + pz * pz; r = Math.sqrt(r2); g = -MU / (r2 * r); j = k / (r2 * r2 * r); q = (5 * pz * pz) / r2
    const ax2 = px * (g + j * (q - 1)), ay2 = py * (g + j * (q - 1)), az2 = pz * (g + j * (q - 3))

    px = x + half * vx2; py = y + half * vy2; pz = z + half * vz2
    const vx3 = vx + half * ax2, vy3 = vy + half * ay2, vz3 = vz + half * az2
    r2 = px * px + py * py + pz * pz; r = Math.sqrt(r2); g = -MU / (r2 * r); j = k / (r2 * r2 * r); q = (5 * pz * pz) / r2
    const ax3 = px * (g + j * (q - 1)), ay3 = py * (g + j * (q - 1)), az3 = pz * (g + j * (q - 3))

    px = x + h * vx3; py = y + h * vy3; pz = z + h * vz3
    const vx4 = vx + h * ax3, vy4 = vy + h * ay3, vz4 = vz + h * az3
    r2 = px * px + py * py + pz * pz; r = Math.sqrt(r2); g = -MU / (r2 * r); j = k / (r2 * r2 * r); q = (5 * pz * pz) / r2
    const ax4 = px * (g + j * (q - 1)), ay4 = py * (g + j * (q - 1)), az4 = pz * (g + j * (q - 3))

    x += sixth * (vx + 2 * vx2 + 2 * vx3 + vx4); y += sixth * (vy + 2 * vy2 + 2 * vy3 + vy4); z += sixth * (vz + 2 * vz2 + 2 * vz3 + vz4)
    vx += sixth * (ax1 + 2 * ax2 + 2 * ax3 + ax4); vy += sixth * (ay1 + 2 * ay2 + 2 * ay3 + ay4); vz += sixth * (az1 + 2 * az2 + 2 * az3 + az4)
    o += 6
    states[o] = x; states[o + 1] = y; states[o + 2] = z; states[o + 3] = vx; states[o + 4] = vy; states[o + 5] = vz
  }
}

/** Position between two samples by cubic Hermite interpolation, exact to metres at the steps used here. */
export function positionAt(track: Trajectory, seconds: number): Vec3 {
  const { states, stepS, count } = track
  const i = Math.max(0, Math.min(count - 2, Math.floor(seconds / stepS)))
  const s = (seconds - i * stepS) / stepS
  const o = i * 6, n = o + 6
  const s2 = s * s, s3 = s2 * s
  const a = 2 * s3 - 3 * s2 + 1, b = (s3 - 2 * s2 + s) * stepS, c = -2 * s3 + 3 * s2, d = (s3 - s2) * stepS
  return [
    a * states[o] + b * states[o + 3] + c * states[n] + d * states[n + 3],
    a * states[o + 1] + b * states[o + 4] + c * states[n + 1] + d * states[n + 4],
    a * states[o + 2] + b * states[o + 5] + c * states[n + 2] + d * states[n + 5],
  ]
}

/** Is a point in the inertial frame lit, under a cylindrical Earth shadow? */
export function isSunlit(x: number, y: number, z: number, sun: Vec3) {
  const along = x * sun[0] + y * sun[1] + z * sun[2]
  return along > 0 || x * x + y * y + z * z - along * along > EARTH_RADIUS_KM * EARTH_RADIUS_KM
}

/** Unit vector of a place on the ground, in the frame that turns with the Earth. */
export const groundDirection = (latitudeDeg: number, longitudeDeg: number): Vec3 => {
  const lat = latitudeDeg * DEG, lon = longitudeDeg * DEG
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]
}

/** Ground angle from the point under the spacecraft at which it looks this far off straight down. */
export function groundAngleForLook(altitudeKm: number, offNadir: number) {
  const s = ((EARTH_RADIUS_KM + altitudeKm) / EARTH_RADIUS_KM) * Math.sin(offNadir)
  return s >= 1 ? Math.acos(EARTH_RADIUS_KM / (EARTH_RADIUS_KM + altitudeKm)) : Math.asin(s) - offNadir
}

/** Ground angle from the point under the spacecraft to a station that sees it at this elevation. */
export const groundAngleForElevation = (altitudeKm: number, elevation: number) =>
  Math.acos((EARTH_RADIUS_KM * Math.cos(elevation)) / (EARTH_RADIUS_KM + altitudeKm)) - elevation

export const earthRotationAt = (startAngle: number, seconds: number) => startAngle + EARTH_ROTATION_RAD_S * seconds
