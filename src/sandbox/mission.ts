/**
 * One mission, judged: can this spacecraft in this orbit picture a place in daylight, deliver the file to a ground
 * station and keep its battery up, all in the time allowed?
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

/** One day of the flight. Every time in it counts from the day's own start. */
export interface Day {
  mission: Mission
  /** Whole days flown before this one. */
  before: number
  greenwich: number
  sun: Vec3
  /** Sampled every `track.stepS` seconds. */
  track: Trajectory
  eclipses: Interval[]
  views: View[]
  contacts: Interval[]
  /** The picture, and the moment its file has landed. Null when they are not known. They may fall on another day. */
  picture: View | null
  deliveredAt: number | null
  /** The battery at each sample of the track. */
  batteryPercent: Float32Array
}

/** The verdicts, with the first day of the flight. Its times therefore count from the start of the mission. */
export interface MissionResult extends Day {
  periodS: number
  node: number
  /** The lowest the battery falls, from the start until the file has landed or the time is up. */
  battery: { lowestPercent: number; lowestAt: number }
  requirements: Requirement[]
  metCount: number
  achieved: boolean
  /** The day worth watching: the one on which the picture is taken, when that is in time, and otherwise the first. */
  shown: Day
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

/** The Sun through one day, between its places at either end. */
function sunThrough(startMs: number) {
  const from = sunDirection(startMs), to = sunDirection(startMs + SECONDS_PER_DAY * 1000)
  return (t: number): Vec3 => {
    const f = t / SECONDS_PER_DAY
    return [from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f, from[2] + (to[2] - from[2]) * f]
  }
}

const findEclipses = (track: Trajectory, sunAt: (t: number) => Vec3) => findIntervals(t => {
  const p = positionAt(track, t), s = sunAt(t), along = p[0] * s[0] + p[1] * s[1] + p[2] * s[2]
  const off = Math.sqrt(Math.max(0, p[0] * p[0] + p[1] * p[1] + p[2] * p[2] - along * along))
  return along > 0 ? -along : EARTH_RADIUS_KM - off
}, track.count, track.stepS)

export function evaluateMission(mission: Mission, startMs = MISSION_START): MissionResult {
  const { design, target, station, needs } = mission
  const inclination = design.inclinationDeg * DEG
  const greenwich = greenwichAngle(startMs)
  const node = ascendingNodeFor(startMs, inclination, target.latitude * DEG, PLANE_LOCAL_HOUR)
  const track = flyOrbit(design.altitudeKm, inclination, node, START_ARGUMENT_OF_LATITUDE, SECONDS_PER_DAY, STEP_S)
  const deadlineS = needs.deadlineHours * 3600
  const dayMs = (day: number) => startMs + day * SECONDS_PER_DAY * 1000

  const views = findViews(track, 0, target, greenwich, startMs)
  const contacts = findContacts(track, 0, station, greenwich)

  // The first daylight view with enough detail is taken, or the first daylight view when none has it. That view, and the
  // contact that brings its file down, are looked for past the first day when they have to be.
  const choose = (list: View[]) => list.find(v => v.daylight && v.detailM <= needs.detailM) ?? list.find(v => v.daylight) ?? null
  let picture = choose(views)
  let deliveredAt = picture ? landing(contacts, picture.best, pictureSeconds) : null
  const legs = [track], laterContacts = picture ? contacts.filter(c => c.end > picture!.best) : []
  for (let day = 1; day < SEARCH_DAYS && deliveredAt === null; day++) {
    const leg = continueOrbit(legs[day - 1], SECONDS_PER_DAY, FAR_STEP_S), from = day * SECONDS_PER_DAY
    legs.push(leg)
    picture ??= choose(findViews(leg, from, target, greenwich, startMs))
    if (!picture) continue
    laterContacts.push(...findContacts(leg, from, station, greenwich).filter(c => c.end > picture!.best))
    deliveredAt = landing(laterContacts, picture.best, pictureSeconds)
  }

  // The battery is followed until the file has landed or the time is up, whichever comes first.
  const inTime = deliveredAt !== null && deliveredAt <= deadlineS
  const lastDay = Math.min(legs.length, Math.ceil((inTime ? deliveredAt! : deadlineS) / SECONDS_PER_DAY)) - 1
  const battery = { lowestPercent: 100, lowestAt: 0 }, chargeAtDawn = [100]
  let batteryPercent = new Float32Array()
  for (let day = 0; day <= Math.max(0, lastDay); day++) {
    const from = day * SECONDS_PER_DAY, flown = flyBattery(legs[day], sunThrough(dayMs(day)), design, chargeAtDawn[day], later(picture, from), shift(deliveredAt, from))
    chargeAtDawn.push(flown.percent[flown.percent.length - 1])
    if (flown.lowest < battery.lowestPercent) { battery.lowestPercent = flown.lowest; battery.lowestAt = from + flown.lowestAt }
    if (day === 0) batteryPercent = flown.percent
  }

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

  const first: Day = {
    mission, before: 0, greenwich, sun: sunDirection(startMs), track, eclipses: findEclipses(track, sunThrough(startMs)), views, contacts, picture, deliveredAt, batteryPercent,
  }
  const pictureDay = picture && picture.best <= deadlineS ? Math.floor(picture.best / SECONDS_PER_DAY) : 0
  return {
    ...first, periodS: orbitalPeriod(design.altitudeKm), node, battery, requirements, metCount, achieved: metCount === requirements.length,
    shown: pictureDay === 0 ? first : flyDay(mission, pictureDay, legs[pictureDay], dayMs(pictureDay), chargeAtDawn[pictureDay], picture, deliveredAt),
  }
}

const shift = (seconds: number | null, by: number) => (seconds === null ? null : seconds - by)
const later = (view: View | null, by: number) => view && { ...view, start: view.start - by, best: view.best - by, end: view.end - by }

/** A later day of the flight, laid out in the same detail as the first. */
function flyDay(mission: Mission, before: number, leg: Trajectory, dayMs: number, charge: number, picture: View | null, deliveredAt: number | null): Day {
  const from = before * SECONDS_PER_DAY, greenwich = greenwichAngle(dayMs), sunAt = sunThrough(dayMs)
  const track = continueOrbit({ states: leg.states.subarray(0, 6), stepS: leg.stepS, count: 1 }, SECONDS_PER_DAY, STEP_S)
  const taken = later(picture, from), landed = shift(deliveredAt, from)
  return {
    mission, before, greenwich, sun: sunAt(0), track, eclipses: findEclipses(track, sunAt), views: findViews(track, 0, mission.target, greenwich, dayMs),
    contacts: findContacts(track, 0, mission.station, greenwich), picture: taken, deliveredAt: landed,
    batteryPercent: flyBattery(track, sunAt, mission.design, charge, taken, landed).percent,
  }
}

/**
 * The battery over one day, from the charge it begins with. The array gives its rated power in sunlight while the spacecraft
 * cruises, as if the cells always faced the Sun then, and nothing while it is turned away to picture or to send.
 */
function flyBattery(track: Trajectory, sunAt: (t: number) => Vec3, design: Design, charge: number, picture: View | null, deliveredAt: number | null) {
  const percent = new Float32Array(track.count)
  const oneWay = Math.sqrt(SPACECRAFT.roundTripEfficiency)
  const capacity = design.batteryWh * 3600
  let stored = (capacity * charge) / 100, lowest = stored, lowestAt = 0
  percent[0] = charge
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
  return { percent, lowest: (100 * lowest) / capacity, lowestAt }
}
