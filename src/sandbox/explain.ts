/**
 * Why a mission succeeds or fails, in one or two sentences, from the same figures the verdicts are made of.
 * The first requirement that fails is the one explained: a mission that never sees its target has no other problem yet.
 */
import { DEG, EARTH_RADIUS_KM, LIMITS, SPACECRAFT } from './constants.ts'
import { cameraReach, cameraReachKm, nearestPass } from './coverage.ts'
import { clock, deadline, decimals, fixed, span, whole } from './format.ts'
import { groundDetail, pictureSeconds, type Design, type MissionResult } from './mission.ts'
import { groundAngleForElevation, orbitalPeriod } from './orbit.ts'

const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)

/** What a search changed, each with where it stood, and a word of warning where few rockets go. */
export function describeChange(from: Design, to: Design): string {
  const parts = [
    from.altitudeKm !== to.altitudeKm && `altitude from ${whole(from.altitudeKm)} to ${whole(to.altitudeKm)} km`,
    from.inclinationDeg !== to.inclinationDeg && `inclination from ${fixed(from.inclinationDeg)}° to ${fixed(to.inclinationDeg)}°`,
    from.arrayW !== to.arrayW && `solar array from ${whole(from.arrayW)} to ${whole(to.arrayW)} W`,
    from.batteryWh !== to.batteryWh && `battery from ${whole(from.batteryWh)} to ${whole(to.batteryWh)} Wh`,
  ].filter(Boolean) as string[]
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0]
  const rare = from.inclinationDeg !== to.inclinationDeg && to.inclinationDeg < 25 ? ' Few shared launches go to an orbit like this one.' : ''
  return `Changed: ${list}.${rare}`
}

/** A number and its unit stay on one line. */
export const explain = (result: MissionResult) => reasonFor(result).replace(/(\d) (?=[a-zA-Z]{1,3}\b)/g, '$1\u00a0')

function reasonFor(result: MissionResult): string {
  const { mission, requirements, picture, deliveredAt, views, contacts } = result
  const { design, needs, target, station } = mission
  const failed = requirements.find(r => r.verdict !== 'met')
  const tilt = Math.min(design.inclinationDeg, 180 - design.inclinationDeg)
  const limitS = needs.deadlineHours * 3600

  if (!failed) {
    const seen = views.filter(v => v.daylight).length
    if (!seen) return `The satellite first sees ${target.name} in daylight after ${span(picture!.best)}, inside the ${deadline(needs.deadlineHours)} allowed, and the picture is on the ground ${span(deliveredAt! - picture!.best)} later.`
    return `The satellite sees ${target.name} in daylight ${times(seen)} on the first day. The first picture is taken at ${clock(picture!.best)}, and it is on the ground ${span(deliveredAt! - picture!.best)} later.`
  }

  if (failed.id === 'view') {
    const reachDeg = cameraReach(design.altitudeKm) / DEG
    if (Math.abs(target.latitude) > tilt + reachDeg) {
      return `Tilted ${fixed(design.inclinationDeg)}°, this orbit never comes within the camera's reach of ${target.name}. It has to tilt at least ${fixed(Math.abs(target.latitude) - reachDeg)}°.`
    }
    const near = nearestPass(result, target), reach = whole(cameraReachKm(design.altitudeKm))
    const dark = views.some(v => !v.daylight && v.best <= limitS)
    const first = picture ? `Its first chance comes after ${span(picture.best)}.` : 'It gets no chance within two weeks.'
    if (near.daylight <= cameraReachKm(design.altitudeKm)) return `${first} That is later than the ${deadline(needs.deadlineHours)} allowed.`
    if (dark) return `On the first day the satellite passes ${target.name} only in the dark. ${first}`
    return `On the first day the satellite does not pass close enough to ${target.name} in daylight. The nearest it comes is ${whole(near.daylight)} km to one side, and its camera reaches only ${reach} km. ${first}`
  }

  if (failed.id === 'delivery') {
    const seesDeg = groundAngleForElevation(design.altitudeKm, LIMITS.stationElevationDeg * DEG) / DEG
    if (Math.abs(station.latitude) > tilt + seesDeg) {
      return `The picture is taken, but this orbit never rises over the ground station at ${station.name}. It has to tilt at least ${fixed(Math.abs(station.latitude) - seesDeg)}°.`
    }
    const inReach = contacts.reduce((sum, c) => sum + Math.max(0, Math.min(c.end, limitS) - Math.max(c.start, picture!.best)), 0)
    return `The picture is taken at ${clock(picture!.best)}, but the file needs ${span(pictureSeconds)} of contact and ${station.name} has the spacecraft in reach for ${inReach ? `only ${span(inReach)}` : 'none'} before the deadline.`
  }

  if (failed.id === 'detail') {
    const below = groundDetail(EARTH_RADIUS_KM + design.altitudeKm, 0)
    return below > needs.detailM
      ? `From ${whole(design.altitudeKm)} km one pixel covers ${fixed(below)} m of ground even straight down. This camera has to fly below ${whole((needs.detailM * SPACECRAFT.focalLengthM) / SPACECRAFT.pixelPitchM / 1000)} km.`
      : `The camera has to turn ${fixed(picture!.offNadirDeg)}° to the side, which stretches one pixel over ${fixed(picture!.detailM, decimals(failed.margin!))} m of ground. A lower orbit, or a closer pass, sharpens it.`
  }

  const period = orbitalPeriod(design.altitudeKm), dark = result.eclipses.reduce((most, e) => Math.max(most, e.end - e.start), 0)
  const made = (design.arrayW * (period - dark)) / 3600, used = (SPACECRAFT.cruiseLoadW * period) / 3600
  return made < used
    ? `When the nights are longest, the solar cells make ${fixed(made)} Wh in each orbit and the satellite uses ${fixed(used)} Wh, so the battery runs down.`
    : `Each night lasts up to ${span(dark)} and takes ${fixed((SPACECRAFT.cruiseLoadW * dark) / 3600)} Wh, more than this battery can give without falling below its limit.`
}
