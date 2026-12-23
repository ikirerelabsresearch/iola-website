/**
 * One mission, judged: can this spacecraft in this orbit picture a place in daylight, deliver the file to a ground
 * station and keep its battery up, all within a day?
 *
 * This is the first-order model behind the sandbox on the home page. It answers in a few milliseconds, so it can run
 * on every slider movement. It is not IkirereSim: there is no drag, attitude, temperature, link budget or picture in it.
 */
import { DEG, EARTH_RADIUS_KM, EARTH_ROTATION_RAD_S, LIMITS, MISSION_START, SECONDS_PER_DAY, SPACECRAFT } from './constants.ts'
import {
  ascendingNodeFor, continueOrbit, flyOrbit, greenwichAngle, isSunlit, orbitalPeriod, positionAt, sunDirection,
  type Trajectory, type Vec3,
} from './orbit.ts'

export interface Place { name: string; latitude: number; longitude: number }

export interface Design {
  altitudeKm: number
  inclinationDeg: number
  arrayW: number
  batteryWh: number
}

export interface Needs {
  /** Hours from the start in which the picture must be made and the file must land. */
  deadlineHours: number
  /** Coarsest pixel that still does the job, metres. */
  detailM: number
  /** The battery must never fall below this, per cent. */
  batteryFloorPercent: number
}

export interface Mission { target: Place; station: Place; design: Design; needs: Needs }

/** Seconds from the mission start. */
export interface Interval { start: number; end: number }

export interface View extends Interval {
  /** The moment the spacecraft passes closest to the target. */
  best: number
  offNadirDeg: number
  detailM: number
  sunElevationDeg: number
  daylight: boolean
}

export type Verdict = 'met' | 'not-met' | 'not-run'
export type RequirementId = 'view' | 'delivery' | 'detail' | 'battery'

export interface Requirement {
  id: RequirementId
  verdict: Verdict
  /** The number required and the number computed, in the requirement's own unit: seconds, metres or per cent. */
  required: number
  computed: number | null
  /** Positive when better than required, in the same unit. */
  margin: number | null
}

export interface MissionResult {
  mission: Mission
  periodS: number
  node: number
  greenwich: number
  sun: Vec3
  /** The first day of flight, sampled every `track.stepS` seconds. */
  track: Trajectory
  eclipses: Interval[]
  views: View[]
  contacts: Interval[]
  /** The first daylight view, whether or not it comes in time. Null when none comes within the search. */
  picture: View | null
  deliveredAt: number | null
  battery: { percent: Float32Array; stepS: number; lowestPercent: number; lowestAt: number }
  requirements: Requirement[]
  metCount: number
  achieved: boolean
}

/** Local solar time at which the orbit plane passes over the target's latitude at the start. */
export const PLANE_LOCAL_HOUR = 10.5
/** Where along the orbit the spacecraft stands at the start: its northernmost point, a quarter turn past the ascending node. */
export const START_ARGUMENT_OF_LATITUDE = Math.PI / 2
/** How far ahead a missing view is looked for. */
export const SEARCH_DAYS = 14

const STEP_S = 20
const FAR_STEP_S = 40

/** Contact time one picture needs to come down. */
export const pictureSeconds = (SPACECRAFT.pictureBytes * 8) / SPACECRAFT.downlinkBitsPerSecond

/** Pixel size on the ground across the look, metres. */
export function groundDetail(radiusKm: number, groundAngle: number) {
  const slantKm = Math.sqrt(EARTH_RADIUS_KM ** 2 + radiusKm ** 2 - 2 * EARTH_RADIUS_KM * radiusKm * Math.cos(groundAngle))
  const offNadir = Math.atan2(EARTH_RADIUS_KM * Math.sin(groundAngle), radiusKm - EARTH_RADIUS_KM * Math.cos(groundAngle))
  return ((SPACECRAFT.pixelPitchM / SPACECRAFT.focalLengthM) * slantKm * 1000) / Math.cos(offNadir + groundAngle)
}

/** How a place on the ground sees, and is seen by, the spacecraft at one moment. */
function look(p: Vec3, place: Place, greenwich: number, seconds: number) {
  const r = Math.hypot(p[0], p[1], p[2])
  const lat = place.latitude * DEG, turn = greenwich + EARTH_ROTATION_RAD_S * seconds + place.longitude * DEG
  const c = (Math.cos(lat) * (p[0] * Math.cos(turn) + p[1] * Math.sin(turn)) + Math.sin(lat) * p[2]) / r
  const groundAngle = Math.acos(Math.max(-1, Math.min(1, c)))
  const visible = c > EARTH_RADIUS_KM / r
  const offNadir = Math.atan2(EARTH_RADIUS_KM * Math.sin(groundAngle), r - EARTH_RADIUS_KM * c)
  const elevation = Math.atan2(c - EARTH_RADIUS_KM / r, Math.sin(groundAngle))
  return { r, groundAngle, visible, offNadir, elevation }
}

/**
 * Every interval in which `inside(t)` is positive, found from evenly spaced samples and closed to 50 ms by bisection.
 * A pass shorter than one step shows only as a peak between samples, so each local maximum is looked into.
 */
export function findIntervals(value: (t: number) => number, count: number, stepS: number, offsetS = 0): Interval[] {
  const found: Interval[] = []
  const cross = (inside: number, outside: number) => {
    while (Math.abs(inside - outside) > 0.05) {
      const middle = (inside + outside) / 2
      if (value(middle) > 0) inside = middle
      else outside = middle
    }
    return inside
  }
  let open: number | null = null
  let before = value(offsetS), previous = before
  if (before > 0) open = offsetS
  for (let i = 1; i < count; i++) {
    const t = offsetS + i * stepS
    const now = value(t)
    if (now > 0 && open === null) open = cross(t, t - stepS)
    else if (now <= 0 && open !== null) { found.push({ start: open, end: cross(t - stepS, t) }); open = null }
    else if (now <= 0 && previous <= 0 && previous > before && previous >= now && i > 1) {
      let lo = t - 2 * stepS, hi = t
      for (let k = 0; k < 24; k++) {
        const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3
        if (value(a) < value(b)) lo = a
        else hi = b
      }
      const peak = (lo + hi) / 2
      if (value(peak) > 0) found.push({ start: cross(peak, t - 2 * stepS), end: cross(peak, t) })
    }
    before = previous
    previous = now
  }
  if (open !== null) found.push({ start: open, end: offsetS + (count - 1) * stepS })
  return found
}

function findViews(track: Trajectory, offsetS: number, target: Place, greenwich: number, startMs: number): View[] {
  const limit = LIMITS.offNadirDeg * DEG
  const at = (t: number) => look(positionAt(track, t - offsetS), target, greenwich, t)
  const value = (t: number) => {
    const s = at(t)
    return s.visible ? limit - s.offNadir : -1 - s.groundAngle
  }
  return findIntervals(value, track.count, track.stepS, offsetS).map(({ start, end }) => {
    let lo = start, hi = end
    while (hi - lo > 0.1) {
      const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3
      if (at(a).groundAngle > at(b).groundAngle) lo = a
      else hi = b
    }
    const best = (lo + hi) / 2, s = at(best)
    const sunElevationDeg = sunElevation(target, startMs + best * 1000)
    return {
      start, end, best, sunElevationDeg, daylight: sunElevationDeg >= LIMITS.sunElevationDeg,
      offNadirDeg: s.offNadir / DEG, detailM: groundDetail(s.r, s.groundAngle),
    }
  })
}

function findContacts(track: Trajectory, offsetS: number, station: Place, greenwich: number): Interval[] {
  const mask = LIMITS.stationElevationDeg * DEG
  return findIntervals(t => look(positionAt(track, t - offsetS), station, greenwich, t).elevation - mask, track.count, track.stepS, offsetS)
}

/** Height of the Sun over a place, degrees. */
export function sunElevation(place: Place, utcMs: number) {
  const sun = sunDirection(utcMs), lat = place.latitude * DEG, turn = greenwichAngle(utcMs) + place.longitude * DEG
  return Math.asin(Math.cos(lat) * (sun[0] * Math.cos(turn) + sun[1] * Math.sin(turn)) + Math.sin(lat) * sun[2]) / DEG
}

/** When the whole file has landed, counting only contact time after the picture. Null when it has not landed in this span. */
function landing(contacts: Interval[], pictureAt: number, neededS: number) {
  let left = neededS
  for (const c of contacts) {
    const from = Math.max(c.start, pictureAt)
    if (c.end <= from) continue
    if (c.end - from >= left) return from + left
    left -= c.end - from
  }
  return null
}

export function evaluateMission(mission: Mission, startMs = MISSION_START): MissionResult {
  const { design, target, station, needs } = mission
  const inclination = design.inclinationDeg * DEG
  const greenwich = greenwichAngle(startMs)
  const node = ascendingNodeFor(startMs, inclination, target.latitude * DEG, PLANE_LOCAL_HOUR)
  const track = flyOrbit(design.altitudeKm, inclination, node, START_ARGUMENT_OF_LATITUDE, SECONDS_PER_DAY, STEP_S)
  const deadlineS = needs.deadlineHours * 3600

  const sunStart = sunDirection(startMs), sunEnd = sunDirection(startMs + SECONDS_PER_DAY * 1000)
  const sunAt = (t: number): Vec3 => {
    const f = t / SECONDS_PER_DAY
    return [sunStart[0] + (sunEnd[0] - sunStart[0]) * f, sunStart[1] + (sunEnd[1] - sunStart[1]) * f, sunStart[2] + (sunEnd[2] - sunStart[2]) * f]
  }
  const eclipses = findIntervals(t => {
    const p = positionAt(track, t), s = sunAt(t), along = p[0] * s[0] + p[1] * s[1] + p[2] * s[2]
    const off = Math.sqrt(Math.max(0, p[0] * p[0] + p[1] * p[1] + p[2] * p[2] - along * along))
    return along > 0 ? -along : EARTH_RADIUS_KM - off
  }, track.count, track.stepS)

  const views = findViews(track, 0, target, greenwich, startMs)
  const contacts = findContacts(track, 0, station, greenwich)

  // The first daylight view with enough detail is taken, or the first daylight view when none has it. That view, and the
  // contact that brings its file down, are looked for past the first day when they have to be.
  const choose = (list: View[]) => list.find(v => v.daylight && v.detailM <= needs.detailM) ?? list.find(v => v.daylight) ?? null
  let picture = choose(views)
  let deliveredAt = picture ? landing(contacts, picture.best, pictureSeconds) : null
  let leg = track, legStart = 0
  const laterContacts = picture ? contacts.filter(c => c.end > picture!.best) : []
  for (let day = 1; day < SEARCH_DAYS && deliveredAt === null; day++) {
    legStart += (leg.count - 1) * leg.stepS
    leg = continueOrbit(leg, SECONDS_PER_DAY, FAR_STEP_S)
    picture ??= choose(findViews(leg, legStart, target, greenwich, startMs))
    if (!picture) continue
    laterContacts.push(...findContacts(leg, legStart, station, greenwich).filter(c => c.end > picture!.best))
    deliveredAt = landing(laterContacts, picture.best, pictureSeconds)
  }

  const battery = flyBattery(track, sunAt, design, picture, deliveredAt)

  const timed = (id: RequirementId, at: number | null): Requirement => ({
    id, required: deadlineS, computed: at, margin: at === null ? null : deadlineS - at,
    verdict: at !== null && at <= deadlineS ? 'met' : 'not-met',
  })
  const requirements: Requirement[] = [
    timed('view', picture?.best ?? null),
    timed('delivery', deliveredAt),
    {
      id: 'detail', required: needs.detailM, computed: picture?.detailM ?? null,
      margin: picture ? needs.detailM - picture.detailM : null,
      verdict: picture ? (picture.detailM <= needs.detailM ? 'met' : 'not-met') : 'not-run',
    },
    {
      id: 'battery', required: needs.batteryFloorPercent, computed: battery.lowestPercent,
      margin: battery.lowestPercent - needs.batteryFloorPercent,
      verdict: battery.lowestPercent >= needs.batteryFloorPercent ? 'met' : 'not-met',
    },
  ]
  const metCount = requirements.filter(r => r.verdict === 'met').length
  return {
    mission, periodS: orbitalPeriod(design.altitudeKm), node, greenwich, sun: sunStart, track, eclipses, views, contacts,
    picture, deliveredAt, battery, requirements, metCount, achieved: metCount === requirements.length,
  }
}

/**
 * The battery over the first day. The array gives its rated power in sunlight while the spacecraft cruises facing the
 * Sun, and nothing while it is turned away to picture or to send. It starts full.
 */
function flyBattery(track: Trajectory, sunAt: (t: number) => Vec3, design: Design, picture: View | null, deliveredAt: number | null) {
  const percent = new Float32Array(track.count)
  const oneWay = Math.sqrt(SPACECRAFT.roundTripEfficiency)
  const capacity = design.batteryWh * 3600
  let stored = capacity, lowest = capacity, lowestAt = 0
  percent[0] = 100
  for (let i = 1; i < track.count; i++) {
    const t = (i - 0.5) * track.stepS
    const o = (i - 1) * 6, n = o + 6, s = track.states
    const lit = isSunlit((s[o] + s[n]) / 2, (s[o + 1] + s[n + 1]) / 2, (s[o + 2] + s[n + 2]) / 2, sunAt(t))
    const imaging = picture !== null && t >= picture.start && t <= picture.end
    const sending = !imaging && deliveredAt !== null && t <= deliveredAt && t >= deliveredAt - pictureSeconds
    const load = imaging ? SPACECRAFT.imagingLoadW : sending ? SPACECRAFT.downlinkLoadW : SPACECRAFT.cruiseLoadW
    const net = (lit && !imaging && !sending ? design.arrayW : 0) - load
    stored = Math.max(0, Math.min(capacity, stored + (net > 0 ? net * oneWay : net / oneWay) * track.stepS))
    if (stored < lowest) { lowest = stored; lowestAt = i * track.stepS }
    percent[i] = (100 * stored) / capacity
  }
  return { percent, stepS: track.stepS, lowestPercent: (100 * lowest) / capacity, lowestAt }
}
