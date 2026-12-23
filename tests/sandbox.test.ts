/**
 * The sandbox's physics against figures it did not produce: published orbits, almanac dates, conservation laws, and two
 * missions flown and recorded in IkirereSim 1.6.1 (runs of 2026-12-23, start 2027-07-16T06:00:00Z).
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DEG, EARTH_RADIUS_KM, J2, MU, TAU } from '../src/sandbox/constants.ts'
import { cameraReachKm, daylightReach, nearestPass, REACH_EDGE, REACH_HEIGHT, REACH_WIDTH } from '../src/sandbox/coverage.ts'
import { explain } from '../src/sandbox/explain.ts'
import { clock, decimals, fixed, span } from '../src/sandbox/format.ts'
import { missionFromQuery, missionToQuery, OPENING_MISSION } from '../src/sandbox/link.ts'
import { evaluateMission, type Design, type Mission } from '../src/sandbox/mission.ts'
import { flyOrbit, greenwichAngle, nodalDrift, orbitalPeriod, sunDirection, sunSynchronousInclinationDeg } from '../src/sandbox/orbit.ts'
import { placeAt, STATIONS } from '../src/sandbox/places.ts'
import { solve } from '../src/sandbox/solve.ts'

const near = (actual: number, expected: number, tolerance: number, what: string) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} is not within ${tolerance} of ${expected}`)
const fly = (design: Partial<Design>, rest: Partial<Mission> = {}) =>
  evaluateMission({ ...OPENING_MISSION, ...rest, design: { ...OPENING_MISSION.design, ...design } })
const finish = (mission: Mission) => {
  const search = solve(mission)
  let step = search.next()
  while (!step.done) step = search.next()
  return step.value
}

test('orbital periods and Sun-synchronous inclinations match published missions', () => {
  near(orbitalPeriod(786) / 60, 100.6, 0.2, 'Sentinel-2 period, minutes (ESA)')
  near(sunSynchronousInclinationDeg(786), 98.62, 0.1, 'Sentinel-2 inclination (ESA)')
  near(orbitalPeriod(705) / 60, 98.9, 0.2, 'Landsat 8 period, minutes (USGS)')
  near(sunSynchronousInclinationDeg(705), 98.2, 0.1, 'Landsat 8 inclination (USGS)')
})

test('the Sun and the Earth stand where the almanac puts them', () => {
  near(greenwichAngle(Date.UTC(2000, 0, 1, 12)) / DEG, 280.46, 0.01, 'sidereal angle at J2000')
  const declination = (utc: number) => Math.asin(sunDirection(utc)[2]) / DEG
  near(declination(Date.UTC(2027, 2, 20, 20, 25)), 0, 0.02, 'March equinox 2027')
  near(declination(Date.UTC(2027, 5, 21, 14, 11)), 23.436, 0.01, 'June solstice 2027')
})

test('a day of J2 flight conserves energy and drifts its node at the secular rate', () => {
  const inclination = 97.4 * DEG, track = flyOrbit(500, inclination, 1, 0, 86400, 20)
  const energy = (i: number) => {
    const [x, y, z, vx, vy, vz] = track.states.subarray(i * 6, i * 6 + 6), r = Math.hypot(x, y, z)
    return (vx * vx + vy * vy + vz * vz) / 2 - (MU / r) * (1 - J2 * (EARTH_RADIUS_KM / r) ** 2 * (1.5 * (z / r) ** 2 - 0.5))
  }
  // 5e-8 of the energy is about 25 m along the track after a day, far below anything the page prints.
  near(energy(track.count - 1) / energy(0), 1, 5e-8, 'energy ratio')
  const node = (i: number) => {
    const [x, y, z, vx, vy, vz] = track.states.subarray(i * 6, i * 6 + 6)
    return Math.atan2(y * vz - z * vy, -(z * vx - x * vz))
  }
  const turned = (((node(track.count - 1) - node(0)) % TAU) + TAU) % TAU
  near(turned / 86400, nodalDrift(500, inclination), nodalDrift(500, inclination) * 0.02, 'node drift, rad/s')
})

test('the 3° mission agrees with IkirereSim run-20261223-131041-3a42cf', () => {
  const r = fly({ inclinationDeg: 3 })
  assert.equal(r.achieved, true)
  near(r.picture!.best, 1573, 5, 'picture taken, s')
  near(r.picture!.offNadirDeg, 18.062, 0.05, 'camera turned, degrees')
  near(r.picture!.detailM, 5.48, 0.05, 'pixel across the look, m')
  near(r.deliveredAt!, 1778, 20, 'file delivered, s')
  near(r.contacts[0].start, 1336, 2, 'contact start, s')
  near(r.contacts[0].end, 1798, 2, 'contact end, s')
  near(r.eclipses[1].start, 4213, 2, 'eclipse start, s')
  near(r.eclipses[1].end, 6291, 2, 'eclipse end, s')
  near(r.battery.lowestPercent, 79.33, 2, 'lowest battery, per cent')
})

test('the Sun-synchronous mission fails its first day, as run-20261223-130353-934e27 did', () => {
  const r = fly({ inclinationDeg: 97.4 })
  assert.deepEqual(r.requirements.map(q => q.verdict), ['not-met', 'not-met', 'met', 'met'])
  assert.equal(r.views.length, 0)
  const recorded = [[6984, 7363], [49689, 49999], [55370, 55566]]
  assert.equal(r.contacts.length, recorded.length)
  r.contacts.forEach((c, i) => { near(c.start, recorded[i][0], 3, `contact ${i + 1} start`); near(c.end, recorded[i][1], 3, `contact ${i + 1} end`) })
  near(r.eclipses[0].start, 2820, 2, 'eclipse start, s')
  near(r.eclipses[0].end, 4922, 2, 'eclipse end, s')
})

test('the daylight swath and the nearest pass tell the same story as the verdict', () => {
  const at = (map: Uint8Array, latitude: number, longitude: number) =>
    map[Math.floor((latitude + 90) * 2) * REACH_WIDTH + Math.floor((longitude + 180) * 2)]
  const { target } = OPENING_MISSION
  const missed = fly({ inclinationDeg: 97.4 }), seen = fly({ inclinationDeg: 3 })
  const map = daylightReach(missed)
  assert.equal(map.length, REACH_WIDTH * REACH_HEIGHT)
  assert.ok(at(map, target.latitude, target.longitude) > REACH_EDGE)
  assert.ok(nearestPass(missed, target).daylight > cameraReachKm(500))
  assert.ok(at(daylightReach(seen), target.latitude, target.longitude) < REACH_EDGE)
  assert.ok(nearestPass(seen, target).daylight < cameraReachKm(500))
})

test('the search finds a design that works, and says so when there is none', () => {
  const kigali = finish(OPENING_MISSION)
  assert.ok(kigali.found)
  assert.equal(fly(kigali.found).achieved, true)
  assert.ok(kigali.found.inclinationDeg < 5)
  const london = { ...OPENING_MISSION, target: placeAt(51.5, -0.13) }, found = finish(london).found
  assert.ok(found && evaluateMission({ ...london, design: found }).achieved)
  assert.equal(finish({ ...OPENING_MISSION, station: STATIONS.find(s => s.name === 'Svalbard')! }).found, null)
})

test('every failure is explained with its own figures', () => {
  assert.match(explain(fly({ inclinationDeg: 97.4 })), /reaches 293 km .* nearer to Kigali than 835 km/)
  assert.match(explain(fly({ inclinationDeg: 30 }, { target: placeAt(51.5, -0.13) })), /has to tilt at least 48\.9°/)
  assert.match(explain(fly({ inclinationDeg: 3, altitudeKm: 700 })), /has to fly below 600 km/)
  assert.match(explain(fly({ inclinationDeg: 3, arrayW: 8 })), /runs down pass after pass/)
  assert.match(explain(fly({ inclinationDeg: 3, batteryWh: 5 })), /more than this battery holds/)
})

test('a mission survives being written as an address, and a bad address is not believed', () => {
  const mission = { ...OPENING_MISSION, target: placeAt(12.34, -56.78), design: { altitudeKm: 455, inclinationDeg: 13.4, arrayW: 12, batteryWh: 44 } }
  assert.deepEqual(missionFromQuery(missionToQuery(mission)), mission)
  assert.deepEqual(missionFromQuery(missionToQuery(OPENING_MISSION)), OPENING_MISSION)
  assert.equal(missionFromQuery('utm_source=x'), null)
  assert.deepEqual(missionFromQuery('target=<script>&inclination=9999&altitude=-4&array=&battery=NaN&hours=5&station=x'), OPENING_MISSION)
})

test('a near miss is written with enough decimals to look like one', () => {
  let close = 0
  for (let altitudeKm = 400; altitudeKm <= 700; altitudeKm += 5) for (const batteryWh of [10, 20, 40]) {
    for (const { id, required, computed, margin, verdict } of fly({ altitudeKm, batteryWh, arrayW: 8 }).requirements) {
      if ((id !== 'detail' && id !== 'battery') || computed === null || margin === null) continue
      const shown = Number(fixed(computed, decimals(margin)).replace('−', '-'))
      assert.equal(id === 'detail' ? shown <= required : shown >= required, verdict === 'met', `${id} at ${altitudeKm} km: ${shown} against ${required}`)
      if (Math.abs(margin) < 0.05) close++
    }
  }
  assert.ok(close > 0, 'no near miss was tried')
})

test('times are written the way the page shows them', () => {
  assert.equal(clock(1571), '00:26:11')
  assert.equal(clock(354610), '4 d 02:30')
  assert.equal(span(193.66), '3 min 14 s')
  assert.equal(span(354610), '4 days 2 h')
})
