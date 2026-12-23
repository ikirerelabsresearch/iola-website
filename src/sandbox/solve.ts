/**
 * "Show me the fix": look for a design that meets all four requirements, changing as little as possible.
 *
 * The orbit is settled first, with power to spare, because no battery helps a spacecraft that never passes its target.
 * Among orbits that work, the one that sees the target most often in daylight wins: one lucky pass is not a design.
 * Then the smallest solar array and battery that hold the floor are kept, starting from the ones already chosen.
 *
 * It is a generator so the page can search between frames and show the count as it goes.
 */
import { DEG, EARTH_RADIUS_KM } from './constants.ts'
import { cameraReach } from './coverage.ts'
import { evaluateMission, groundDetail, type Design, type Mission } from './mission.ts'
import { sunSynchronousInclinationDeg } from './orbit.ts'

export const RANGES = {
  altitudeKm: { min: 350, max: 800, step: 5 },
  inclinationDeg: { min: 0, max: 110, step: 0.1 },
  arrayW: { min: 5, max: 60, step: 1 },
  batteryWh: { min: 5, max: 80, step: 1 },
} as const satisfies Record<keyof Design, { min: number; max: number; step: number }>

const round = (value: number, step: number) => Math.round(Math.round(value / step) * step * 10) / 10
const within = (value: number, key: keyof Design) => {
  const { min, max, step } = RANGES[key]
  return round(Math.max(min, Math.min(max, value)), step)
}

function altitudes(mission: Mission) {
  const fine = (km: number) => groundDetail(EARTH_RADIUS_KM + km, 0) <= mission.needs.detailM * 0.92
  const list = [mission.design.altitudeKm, 500, 550, 450, 400, 350].filter(fine)
  return [...new Set(list.length ? list : [RANGES.altitudeKm.min])]
}

function inclinations(mission: Mission, altitudeKm: number) {
  const latitude = Math.abs(mission.target.latitude), reach = cameraReach(altitudeKm) / DEG
  const near = [1, 0.5, 1.5, 0, 2, 3, -1, 4, 6, 8, -reach + 0.4].map(offset => latitude + offset)
  const wide = Array.from({ length: 23 }, (_, i) => i * 5)
  const list = [mission.design.inclinationDeg, sunSynchronousInclinationDeg(altitudeKm), ...near, ...wide]
  return [...new Set(list.filter(i => i >= 0 && i <= RANGES.inclinationDeg.max).map(i => within(i, 'inclinationDeg')))]
}

export interface Search { tried: number; found: Design | null }

export function* solve(mission: Mission): Generator<Search, Search> {
  let tried = 0
  let orbit: { design: Design; seen: number } | null = null
  const ample = { arrayW: RANGES.arrayW.max, batteryWh: RANGES.batteryWh.max }
  for (const altitudeKm of altitudes(mission)) {
    for (const inclinationDeg of inclinations(mission, altitudeKm)) {
      const design = { altitudeKm, inclinationDeg, ...ample }
      const result = evaluateMission({ ...mission, design })
      tried++
      const seen = result.views.filter(v => v.daylight && v.detailM <= mission.needs.detailM).length
      if (result.achieved && (!orbit || seen > orbit.seen)) orbit = { design, seen }
      yield { tried, found: null }
    }
    if (orbit) break
  }
  if (!orbit) return { tried, found: null }

  const { altitudeKm, inclinationDeg } = orbit.design
  const start = mission.design
  for (let extra = 0; extra <= RANGES.arrayW.max + RANGES.batteryWh.max; extra += 5) {
    for (let more = 0; more <= extra; more += 5) {
      const design = {
        altitudeKm, inclinationDeg,
        arrayW: within(start.arrayW + more, 'arrayW'), batteryWh: within(start.batteryWh + extra - more, 'batteryWh'),
      }
      const result = evaluateMission({ ...mission, design })
      tried++
      if (result.achieved) return { tried, found: design }
      yield { tried, found: null }
    }
  }
  return { tried, found: null }
}
