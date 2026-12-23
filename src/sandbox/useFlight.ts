/**
 * Flies the mission on screen: keeps the clock, draws the globe, and moves the playhead and read-out with it.
 *
 * The clock runs sixty times a second and touches the page directly. React hears about it only when the visitor starts,
 * stops or changes the mission, so a slider stays as quick as the arithmetic behind it.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { lessMotion } from '../motion'
import { SECONDS_PER_DAY } from './constants.ts'
import { clock, whole } from './format.ts'
import { createGlobe, type Globe } from './globe.ts'
import type { MissionResult, Place } from './mission.ts'
import { placeAt } from './places.ts'

const between = (t: number, spans: { start: number; end: number }[]) => spans.some(s => t >= s.start && t <= s.end)

/** What the spacecraft is doing, in words. */
function activity(r: MissionResult, t: number) {
  const { picture, deliveredAt } = r
  if (picture && t >= picture.start && t <= picture.end) return `Taking the picture of ${r.mission.target.name}`
  const inReach = between(t, r.contacts)
  if (inReach && picture && deliveredAt && t > picture.end && t <= deliveredAt) return `Sending the file to ${r.mission.station.name}`
  if (inReach) return `In reach of ${r.mission.station.name}`
  return between(t, r.eclipses) ? 'In the Earth’s shadow' : 'In sunlight'
}

/** Mission seconds to one second of the visitor's: a day in under four minutes, slowing down for the picture and the downlink. */
function pace(r: MissionResult, t: number) {
  const { picture, deliveredAt } = r
  if (picture && t > picture.start - 120 && t < picture.end + 30) return 45
  if (picture && deliveredAt && t > picture.end && t < deliveredAt && between(t, r.contacts)) return 70
  return 400
}

export function useFlight(result: MissionResult, onPick: (target: Place) => void) {
  const canvas = useRef<HTMLCanvasElement>(null), day = useRef<HTMLDivElement>(null)
  const time = useRef<HTMLSpanElement>(null), doing = useRef<HTMLSpanElement>(null), scrubber = useRef<HTMLInputElement>(null)
  const targetLabel = useRef<HTMLDivElement>(null), stationLabel = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(true)
  /** Goes up when the browser takes the graphics away and gives them back, which means drawing from scratch. */
  const [restored, setRestored] = useState(0)
  /** `asked`: the visitor pressed play. `rests`: left alone, the flight stands still, for a visitor who wants less motion or a machine that would labour. */
  const flight = useRef({ seconds: 0, playing: true, stale: true, asked: false, rests: false, result, onPick })

  useEffect(() => { Object.assign(flight.current, { result, onPick, stale: true }) }, [result, onPick])

  const write = useCallback(() => {
    const { seconds, result: r } = flight.current
    day.current?.style.setProperty('--at', (seconds / SECONDS_PER_DAY).toFixed(5))
    if (time.current) time.current.textContent = clock(seconds)
    const battery = r.battery.percent[Math.min(r.battery.percent.length - 1, Math.round(seconds / r.battery.stepS))]
    const text = `${activity(r, seconds)}, battery ${whole(battery)} %`
    if (doing.current && doing.current.textContent !== text) doing.current.textContent = text
    if (scrubber.current && document.activeElement !== scrubber.current) scrubber.current.value = String(Math.round(seconds))
  }, [])

  const run = useCallback((on: boolean) => { flight.current.playing = on; setPlaying(on) }, [])
  const play = useCallback((on: boolean) => { flight.current.asked = on; run(on) }, [run])
  const goTo = useCallback((seconds: number) => {
    Object.assign(flight.current, { seconds: Math.max(0, Math.min(SECONDS_PER_DAY - 1, seconds)), stale: true })
    write()
  }, [write])

  /** Picks the flight up some minutes before a moment worth seeing, or stands at that moment where the flight rests. */
  const approach = useCallback((moment: number, before: number) => {
    const { rests } = flight.current
    goTo(rests ? moment : moment - before)
    run(!rests)
  }, [goTo, run])

  useEffect(() => {
    const surface = canvas.current!
    const lost = (e: Event) => { e.preventDefault(); delete surface.dataset.on }, back = () => setRestored(n => n + 1)
    surface.addEventListener('webglcontextlost', lost)
    surface.addEventListener('webglcontextrestored', back)
    const forget = () => { surface.removeEventListener('webglcontextlost', lost); surface.removeEventListener('webglcontextrestored', back) }
    let globe: Globe | null = null
    try { globe = createGlobe(surface, { latitude: 7, longitude: 25 }) } catch (error) { console.error('The globe could not be drawn.', error) }
    /** Null where there is no WebGL. The clock and the timeline run all the same, beside a still picture. */
    const earth = globe
    if (!earth) surface.dataset.off = ''
    // Drawn at rest, it shows minute 25, with a stretch of the path flown. The still picture, which a slow machine keeps, is the start.
    if (earth?.software || lessMotion()) { flight.current.rests = true; run(false); if (earth && !earth.software) goTo(1500) }
    let ratio = earth?.software ? 0.75 : Math.min(window.devicePixelRatio || 1, 2), shown: MissionResult | null = null
    let frame = 0, last = 0, visible = false, drawn = 0, slow = 0, ready = false
    // The still picture stays until the Earth can take its place, and for good if its ground never comes. It is the same Earth,
    // so a machine that draws slowly is spared until something on it has changed.
    const changed = () => flight.current.seconds > 0 || surface.parentElement!.dataset.changed !== undefined
    earth?.ready.then(() => { ready = true; flight.current.stale = !earth.software || changed() }, (error: unknown) => { console.error('The globe could not be drawn.', error); surface.dataset.off = '' })
    const place = (label: HTMLDivElement | null, p: Place, wanted: boolean) => {
      if (!label || !earth) return
      const at = earth.locate(p)
      label.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`
      label.style.opacity = wanted && at.facing ? '1' : '0'
    }
    const label = () => {
      const { target, station } = flight.current.result.mission
      const apart = Math.hypot(target.latitude - station.latitude, target.longitude - station.longitude) > 2.5
      place(targetLabel.current, target, true)
      place(stationLabel.current, station, apart)
    }
    const fit = () => { earth?.resize(ratio); label(); flight.current.stale = true }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const elapsed = Math.min(0.1, (now - last) / 1000), f = flight.current
      last = now
      if (!visible || document.hidden) return
      if (f.playing) { f.seconds = (f.seconds + elapsed * pace(f.result, f.seconds)) % SECONDS_PER_DAY; f.stale = true }
      if (!f.stale) return
      f.stale = false
      write()
      if (!earth || !ready) return
      if (shown !== f.result) { shown = f.result; earth.show(shown); label() }
      earth.draw(f.seconds)
      if (drawn++ === 0) surface.dataset.on = ''
      // A machine that cannot keep up gets a coarser picture, never a slower clock. One that still cannot is given a still.
      if (drawn > 20 && drawn < 400) {
        slow = elapsed > 0.036 ? slow + 1 : Math.max(0, slow - 1)
        if (slow > 18 && ratio > 0.6) { ratio = Math.max(0.6, ratio * 0.7); slow = 0; fit() }
        else if (slow > 18 && elapsed > 0.09 && !f.asked) { f.rests = true; run(false); slow = 0 }
      }
    }

    let drag: { x: number; y: number; far: number } | null = null
    const down = (e: PointerEvent) => { if (e.button === 0 && earth) { drag = { x: e.clientX, y: e.clientY, far: 0 }; surface.setPointerCapture(e.pointerId) } }
    const move = (e: PointerEvent) => {
      if (!drag || !earth) return
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      drag = { x: e.clientX, y: e.clientY, far: drag.far + Math.abs(dx) + Math.abs(dy) }
      if (drag.far < 5) return
      earth.turn(dx, dy); label(); flight.current.stale = true
    }
    const up = (e: PointerEvent) => {
      const click = drag !== null && drag.far < 5
      drag = null
      if (!click || !earth) return
      const box = surface.getBoundingClientRect(), p = earth.pick(e.clientX - box.left, e.clientY - box.top)
      if (p) flight.current.onPick(placeAt(Math.max(-85, Math.min(85, Math.round(p.latitude * 100) / 100)), Math.round(p.longitude * 100) / 100))
    }
    const cancel = () => { drag = null }
    surface.addEventListener('pointerdown', down)
    surface.addEventListener('pointermove', move)
    surface.addEventListener('pointerup', up)
    surface.addEventListener('pointercancel', cancel)

    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting }), sizes = new ResizeObserver(fit)
    watch.observe(surface.parentElement!)
    sizes.observe(surface)
    fit()
    frame = requestAnimationFrame(tick)

    // The sharp textures wait until the page has settled, and are left alone on a connection that asks for less.
    const link = (navigator as { connection?: { saveData?: boolean } }).connection
    const later = window.setTimeout(() => {
      if (!earth || link?.saveData || earth.software) return
      earth.sharpen(surface.clientWidth * ratio > 1000 ? 4 : 2).then(() => { flight.current.stale = true }, () => { /* The first textures stay. */ })
    }, 2500)

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(later)
      forget()
      watch.disconnect()
      sizes.disconnect()
      surface.removeEventListener('pointerdown', down)
      surface.removeEventListener('pointermove', move)
      surface.removeEventListener('pointerup', up)
      surface.removeEventListener('pointercancel', cancel)
      earth?.destroy()
    }
  }, [goTo, run, write, restored])

  return { canvas, day, time, doing, scrubber, targetLabel, stationLabel, playing, play, approach, goTo }
}
