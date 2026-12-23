/**
 * A mission as a web address, so it can be shared, bookmarked, and carried from the sandbox to the pilot request.
 * Everything read back is checked against the ranges the sliders allow: an address is typed by strangers.
 */
import type { Mission, Place } from './mission.ts'
import { KIGALI_TARGET, STATIONS, TARGETS, placeAt } from './places.ts'
import { DEADLINES, RANGES, withDeadline } from './solve.ts'

/** The mission the page opens with: the usual choice of orbit, asked to do an unusual job. */
export const OPENING_MISSION: Mission = {
  target: KIGALI_TARGET,
  station: STATIONS[0],
  design: { altitudeKm: 500, inclinationDeg: 97.4, arrayW: 80, batteryWh: 40 },
  needs: { deadlineHours: 24, detailM: 6, batteryFloorPercent: 30 },
}
/** The same mission with the time it takes, which is the one flown and recorded in IkirereSim. */
export const FLOWN_MISSION = withDeadline(OPENING_MISSION, 168)

const named = (list: Place[], name: string | null) => list.find(p => p.name.toLowerCase() === name?.toLowerCase())

export function missionToQuery({ target, station, design, needs }: Mission) {
  const known = named(TARGETS, target.name)
  return new URLSearchParams({
    target: known ? known.name : `${target.latitude.toFixed(2)},${target.longitude.toFixed(2)}`,
    station: station.name,
    altitude: String(design.altitudeKm), inclination: String(design.inclinationDeg),
    array: String(design.arrayW), battery: String(design.batteryWh), hours: String(needs.deadlineHours),
  }).toString()
}

/** Null when the address carries no mission. A value outside its range falls back to the opening mission's. */
export function missionFromQuery(query: string | URLSearchParams): Mission | null {
  const q = new URLSearchParams(query)
  if (!q.has('target') || !q.has('inclination')) return null
  const o = OPENING_MISSION
  const number = (key: string, min: number, max: number, otherwise: number) => {
    const text = q.get(key), value = Number(text)
    return text?.trim() && value >= min && value <= max ? value : otherwise
  }
  const target = q.get('target')!, point = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(target)
  const latitude = Number(point?.[1]), longitude = Number(point?.[2])
  const hours = number('hours', 1, 336, o.needs.deadlineHours)
  return {
    target: named(TARGETS, target) ?? (point && Math.abs(latitude) <= 85 && Math.abs(longitude) <= 180 ? placeAt(latitude, longitude) : o.target),
    station: named(STATIONS, q.get('station')) ?? o.station,
    design: {
      altitudeKm: number('altitude', RANGES.altitudeKm.min, RANGES.altitudeKm.max, o.design.altitudeKm),
      inclinationDeg: number('inclination', RANGES.inclinationDeg.min, RANGES.inclinationDeg.max, o.design.inclinationDeg),
      arrayW: number('array', RANGES.arrayW.min, RANGES.arrayW.max, o.design.arrayW),
      batteryWh: number('battery', RANGES.batteryWh.min, RANGES.batteryWh.max, o.design.batteryWh),
    },
    needs: { ...o.needs, deadlineHours: (DEADLINES as readonly number[]).includes(hours) ? hours : o.needs.deadlineHours },
  }
}

const KEPT = 'ikirere.mission'
/** Keeps a mission for the length of the visit. A browser that refuses storage only forgets it. */
export function rememberMission(query: string) { try { sessionStorage.setItem(KEPT, query) } catch { /* Nothing kept. */ } }
export function forgetMission() { try { sessionStorage.removeItem(KEPT) } catch { /* Nothing was kept. */ } }
export function rememberedMission() { try { return missionFromQuery(sessionStorage.getItem(KEPT) ?? '') } catch { return null } }
