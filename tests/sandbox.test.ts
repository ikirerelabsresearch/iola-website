/**
 * The sandbox's physics against figures it did not produce: published orbits, almanac dates, conservation laws, and one
 * mission flown three times and recorded in IkirereSim 1.6.1 (runs of 2026-12-23, start 2027-07-16T06:00:00Z).
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FLIGHTS, WINDOW } from '../src/data/flight.ts'
import { DEG, EARTH_RADIUS_KM, J2, MU, TAU } from '../src/sandbox/constants.ts'
import { cameraReachKm, daylightReach, nearestPass, REACH_EDGE, REACH_HEIGHT, REACH_WIDTH } from '../src/sandbox/coverage.ts'
import { describeChange, explain } from '../src/sandbox/explain.ts'
import { clock, decimals, fixed, span } from '../src/sandbox/format.ts'
import { FLOWN_MISSION, missionFromQuery, missionToQuery, OPENING_MISSION } from '../src/sandbox/link.ts'
import { evaluateMission, type Design, type Mission } from '../src/sandbox/mission.ts'
import { flyOrbit, greenwichAngle, nodalDrift, orbitalPeriod, sunDirection, sunSynchronousInclinationDeg } from '../src/sandbox/orbit.ts'
import { placeAt, STATIONS } from '../src/sandbox/places.ts'
import { RANGES, solve, timeEnough, withDeadline } from '../src/sandbox/solve.ts'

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

test('the first day of the mission agrees with run-20261223-182808-4ec201', () => {
  const r = evaluateMission(OPENING_MISSION), recorded = [[6984, 7363], [49689, 49999], [55370, 55566]]
  assert.deepEqual(r.requirements.map(q => q.verdict), ['not-met', 'not-met', 'met', 'met'])
  assert.equal(r.views.length, 0)
  assert.equal(r.contacts.length, recorded.length)
  r.contacts.forEach((c, i) => { near(c.start, recorded[i][0], 3, `contact ${i + 1} start`); near(c.end, recorded[i][1], 3, `contact ${i + 1} end`) })
  near(r.eclipses[0].start, 2820, 3, 'eclipse start, s')
  near(r.eclipses[0].end, 4922, 3, 'eclipse end, s')
})

test('so does its fifth day, when Kigali is pictured, after four days without air drag', () => {
  const r = evaluateMission(FLOWN_MISSION), { shown } = r, since = shown.before * 86400
  assert.equal(r.achieved, true)
  assert.equal(shown.before, 4)
  near(since + shown.picture!.best, 354598, 15, 'nearest to Kigali, s')
  near(shown.picture!.offNadirDeg, 0.98, 1, 'camera turned, degrees')
  near(shown.picture!.detailM, 5.19, 0.05, 'pixel across the look, m')
  near(since + shown.deliveredAt!, 354811, 15, 'file delivered, s')
  near(since + shown.contacts[0].start, 354375, 15, 'contact start, s')
  near(since + shown.contacts[0].end, 354825, 15, 'contact end, s')
  near(since + shown.eclipses[2].start, 355977, 15, 'eclipse start, s')
  near(since + shown.eclipses[2].end, 358077, 15, 'eclipse end, s')
  // IkirereSim turns back to the Sun when a tenth of the charge is gone, so it can meet the shadow with less than a full battery. The sandbox always meets it full.
  const flown = FLIGHTS[2].lowest.percent
  assert.ok(r.battery.lowestPercent > flown && r.battery.lowestPercent - flown < 8, `lowest battery: ${r.battery.lowestPercent} against ${flown} flown`)
})

test('the words beside the three flights hold for the figures beside them', () => {
  const [earth, twice, sun] = FLIGHTS
  for (const f of FLIGHTS) assert.equal(f.achieved, f.lowest.percent >= WINDOW.floor, f.name)
  assert.deepEqual(FLIGHTS.map(f => f.achieved), [false, true, true])
  assert.equal(twice.batteryWh, 2 * earth.batteryWh)
  assert.equal(sun.massKg, earth.massKg)
  assert.ok(sun.lowest.percent > twice.lowest.percent && sun.massKg < twice.massKg, 'turning the cells does better, and is the lighter way')
  assert.equal((earth.lowest.at - WINDOW.from) % 60, 0, 'the chart cannot stop at the lowest charge')
  for (const { name, trace } of FLIGHTS) {
    assert.equal(trace.seconds.length, trace.percent.length, name)
    assert.deepEqual([trace.seconds[0], trace.seconds.at(-1)], [WINDOW.from, WINDOW.to], name)
    assert.ok(trace.seconds.every((s, i) => i === 0 || s > trace.seconds[i - 1]), name)
  }
  assert.equal(Math.min(...earth.trace.percent), earth.lowest.percent)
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

test('a mission that only lacks time is offered the shortest deadline that is long enough', () => {
  assert.equal(timeEnough(evaluateMission(OPENING_MISSION)), 168)
  assert.equal(timeEnough(evaluateMission(FLOWN_MISSION)), null, 'a mission that is met needs no more time')
  assert.equal(timeEnough(fly({ altitudeKm: 700 })), null, 'no wait sharpens a camera')
  assert.equal(timeEnough(fly({ batteryWh: RANGES.batteryWh.min })), null, 'no wait fills a battery that is too small')
  let offers = 0
  for (const station of STATIONS) for (const latitude of [-35, 0, 35, 60]) {
    const mission = { ...OPENING_MISSION, station, target: placeAt(latitude, 20) }, enough = timeEnough(evaluateMission(mission))
    if (enough) { offers++; assert.equal(evaluateMission(withDeadline(mission, enough)).achieved, true, `${station.name}, ${latitude}°, ${enough} h`) }
  }
  assert.ok(offers > 5, 'hardly any wait was offered')
})

test('what a search changed is said in words, with a warning where few rockets go', () => {
  const from = OPENING_MISSION.design
  assert.equal(describeChange(from, { ...from, inclinationDeg: 3 }), 'Changed: inclination from 97.4° to 3.0°. Few shared launches go to an orbit like this one.')
  assert.equal(describeChange(from, { ...from, altitudeKm: 550, batteryWh: 60 }), 'Changed: altitude from 500 to 550 km and battery from 40 to 60 Wh.')
})

test('every failure is explained with its own figures', () => {
  const why = (result: ReturnType<typeof fly>) => explain(result).replaceAll('\u00a0', ' ')
  assert.match(why(fly({ inclinationDeg: 97.4 })), /not pass close enough to Kigali in daylight\. The nearest it comes is 835 km to one side, and its camera reaches only 293 km\. Its first chance comes after 4 days 2 h\./)
  assert.match(why(fly({ inclinationDeg: 30 }, { target: placeAt(51.5, -0.13) })), /has to tilt at least 48\.9°/)
  assert.match(why(fly({ inclinationDeg: 3, altitudeKm: 700 })), /has to fly below 600 km/)
  assert.match(why(fly({ inclinationDeg: 3, arrayW: 25 })), /so the battery runs down/)
  assert.match(why(fly({ inclinationDeg: 3, batteryWh: 12 })), /more than this battery can give/)
})

test('a mission survives being written as an address, and a bad address is not believed', () => {
  const mission = { ...OPENING_MISSION, target: placeAt(12.34, -56.78), design: { altitudeKm: 455, inclinationDeg: 13.4, arrayW: 62, batteryWh: 44 } }
  assert.deepEqual(missionFromQuery(missionToQuery(mission)), mission)
  assert.deepEqual(missionFromQuery(missionToQuery(OPENING_MISSION)), OPENING_MISSION)
  assert.equal(missionFromQuery('utm_source=x'), null)
  assert.deepEqual(missionFromQuery('target=<script>&inclination=9999&altitude=-4&array=&battery=NaN&hours=5&station=x'), OPENING_MISSION)
})

test('a near miss is written with enough decimals to look like one', () => {
  let close = 0
  for (let altitudeKm = 400; altitudeKm <= 700; altitudeKm += 5) for (const batteryWh of [15, 20, 22, 40]) {
    for (const { id, required, computed, margin, verdict } of fly({ altitudeKm, batteryWh, arrayW: 38 }).requirements) {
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
  assert.equal(span(193.66), '3\u00a0min\u00a014\u00a0s')
  assert.equal(span(354610), '4\u00a0days\u00a02\u00a0h')
})
