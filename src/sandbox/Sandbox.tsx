/**
 * The sandbox: one mission in a sentence, a spacecraft on four sliders, four requirements, and the Earth it is all judged on.
 * It opens on the orbit most missions are given, which fails, because finding that out early is what the product is for.
 */
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import { lessMotion } from '../motion'
import { asset } from '../site'
import { describeChange, explain } from './explain.ts'
import { clock, deadline, decimals, fixed, signed, whole } from './format.ts'
import { FLOWN_MISSION, missionFromQuery, missionToQuery, OPENING_MISSION, rememberMission } from './link.ts'
import { evaluateMission, SEARCH_DAYS, type Design, type Mission, type MissionResult, type Place, type Requirement } from './mission.ts'
import { sunSynchronousInclinationDeg } from './orbit.ts'
import { STATIONS, TARGETS } from './places.ts'
import { DEADLINES, RANGES, solve, timeEnough, withDeadline } from './solve.ts'
import Timeline from './Timeline'
import { useFlight } from './useFlight.ts'
import './sandbox.css'

const SLIDERS: { key: keyof Design; label: string; unit: string; digits: number }[] = [
  { key: 'altitudeKm', label: 'Altitude', unit: ' km', digits: 0 },
  { key: 'inclinationDeg', label: 'Inclination', unit: '°', digits: 1 },
  { key: 'arrayW', label: 'Solar array', unit: ' W', digits: 0 },
  { key: 'batteryWh', label: 'Battery', unit: ' Wh', digits: 0 },
]
const VERDICTS = { met: ['ok', 'Met'], 'not-met': ['fail', 'Not met'], 'not-run': ['none', 'Not run'] } as const

function row(r: Requirement, { target, station, needs }: Mission) {
  const late = r.margin === null ? '' : r.margin < 0 ? `−${clock(r.margin)}` : `+${clock(r.margin)}`, places = decimals(r.margin ?? 1)
  switch (r.id) {
    case 'view': return [`Picture of ${target.name} in daylight`, `in ${deadline(needs.deadlineHours)}`, r.computed === null ? `none in ${SEARCH_DAYS} days` : clock(r.computed), late]
    case 'delivery': return [`File received at ${station.name}`, `in ${deadline(needs.deadlineHours)}`, r.computed === null ? 'none' : clock(r.computed), late]
    case 'detail': return ['Ground covered by one pixel', `≤ ${fixed(r.required)} m`, r.computed === null ? '' : `${fixed(r.computed, places)} m`, r.margin === null ? '' : `${signed(r.margin, places)} m`]
    case 'battery': return ['Lowest battery charge', `≥ ${whole(r.required)} %`, `${fixed(r.computed!, places)} %`, `${signed(r.margin!, places)} %`]
  }
}

/** A choice inside the sentence. The words show; the browser's own list does the choosing. */
function Pick({ label, value, options, onChange }: { label: string; value: string; options: readonly (readonly [string, string])[]; onChange: (value: string) => void }) {
  return (
    <span className="pick">
      <span aria-hidden>{options.find(([key]) => key === value)?.[1]}</span>
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </span>
  )
}

/** Two inclinations worth a jump: over the target, and turning with the Sun. The target's label moves aside for the other one. */
function Marks({ mission, onChange }: { mission: Mission; onChange: (inclinationDeg: number) => void }) {
  const { design, target } = mission, latitude = Math.abs(target.latitude), follows = sunSynchronousInclinationDeg(design.altitudeKm)
  const at = (degrees: number) => ({ '--mark': degrees / RANGES.inclinationDeg.max }) as CSSProperties
  const jump = (degrees: number) => () => onChange(Math.round(degrees * 10) / 10)
  return (
    <div className="marks">
      <button type="button" style={at(latitude)} data-side={latitude < 40 ? 'after' : 'before'} aria-label={`Match the latitude of ${target.name}`} onClick={jump(latitude)}>
        {latitude > 62 ? '' : target.name.length > 14 ? 'Target' : target.name}
      </button>
      <button type="button" style={at(follows)} data-side="before" onClick={jump(follows)}>Sun-synchronous</button>
    </div>
  )
}

function Sliders({ mission, onChange }: { mission: Mission; onChange: (design: Partial<Design>) => void }) {
  const { design } = mission
  return (
    <div className="sliders">
      {SLIDERS.map(({ key, label, unit, digits }) => {
        const { min, max } = RANGES[key], text = fixed(design[key], digits) + unit
        return (
          <div key={key} className="slider">
            <label htmlFor={`design-${key}`}>{label}</label>
            <div>
              <input id={`design-${key}`} type="range" {...RANGES[key]} value={design[key]} onChange={e => onChange({ [key]: Number(e.target.value) })}
                style={{ '--fill': (design[key] - min) / (max - min) } as CSSProperties} aria-valuetext={text} />
              {key === 'inclinationDeg' && <Marks mission={mission} onChange={inclinationDeg => onChange({ inclinationDeg })} />}
            </div>
            <output htmlFor={`design-${key}`} className="figure">{text}</output>
          </div>
        )
      })}
    </div>
  )
}

function Verdicts({ result }: { result: MissionResult }) {
  return (
    <table className="verdicts figure">
      <caption className="sr-only">Each requirement, what this spacecraft achieves, and the verdict</caption>
      <thead><tr><th scope="col">Requirement</th><th scope="col">Required</th><th scope="col">Computed</th><th scope="col">Margin</th><th scope="col">Verdict</th></tr></thead>
      <tbody>
        {result.requirements.map(r => {
          const [name, required, computed, margin] = row(r, result.mission), [tone, word] = VERDICTS[r.verdict]
          return (
            <tr key={r.id}>
              <th scope="row">{name}</th><td>{required}</td><td>{computed}</td><td>{margin}</td>
              <td><span className="mark" data-tone={tone}>{word}</span></td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
type Search = { state: 'searching' | 'none'; tried: number } | null
const OPENING = missionToQuery(OPENING_MISSION), FLOWN = missionToQuery(FLOWN_MISSION)

export default function Sandbox({ children }: { children: ReactNode }) {
  const [mission, setMission] = useState(OPENING_MISSION)
  const [search, setSearch] = useState<Search>(null)
  /** What the page changed for the visitor, in words, and the mission as it was before. */
  const [changed, setChanged] = useState<{ words: string; before: Mission } | null>(null)
  const [copied, setCopied] = useState(false)
  const settled = useDeferredValue(mission)
  const result = useMemo(() => evaluateMission(settled), [settled])
  const reason = useMemo(() => explain(result), [result])
  const enough = useMemo(() => timeEnough(result), [result])
  const run = useRef(0)

  const change = useCallback((next: Partial<Mission>) => {
    run.current++
    setSearch(null)
    setChanged(null)
    setCopied(false)
    setMission(m => ({ ...m, ...next }))
  }, [])
  const pickTarget = useCallback((target: Place) => change({ target }), [change])
  const { canvas, day, time, doing, scrubber, targetLabel, stationLabel, playing, play, approach, goTo } = useFlight(result.shown, pickTarget)

  // A shared address opens on its own mission. It is read after the first render, which must match the page as built.
  useEffect(() => {
    const shared = missionFromQuery(window.location.search)
    if (shared) setMission(shared)
  }, [])

  // Read out once the visitor has stopped moving a slider.
  const [announced, setAnnounced] = useState('')
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const wait = window.setTimeout(() => setAnnounced(`${result.metCount} of 4 requirements met. ${changed?.words ?? ''} ${reason}`), 900)
    return () => window.clearTimeout(wait)
  }, [result, reason, changed])

  /** Puts a mission that works on screen, says what was changed to get there, and joins the flight just before its picture. */
  const present = (next: Mission, words: string) => {
    setMission(next)
    setSearch(null)
    setChanged({ words, before: mission })
    approach(evaluateMission(next).shown.picture!.best, 720)
  }
  const wait = () => {
    const { deadlineHours } = mission.needs
    run.current++
    setCopied(false)
    present(withDeadline(mission, enough!), `Changed: only the time allowed, from ${deadline(deadlineHours)} to ${deadline(enough!)}. The orbit is still yours.`)
  }
  const redesign = async () => {
    const mine = ++run.current, from = mission.design, steps = solve(mission)
    setCopied(false)
    let step = steps.next()
    while (!step.done) {
      const until = performance.now() + 9
      while (!step.done && performance.now() < until) step = steps.next()
      setSearch({ state: 'searching', tried: step.value.tried })
      await frame()
      if (run.current !== mine) return
    }
    const { found, tried } = step.value
    if (!found) { setSearch({ state: 'none', tried }); return }
    play(false)
    if (!lessMotion()) {
      const began = performance.now(), lasts = 1500
      for (let now = began; now < began + lasts; now = performance.now()) {
        const s = (now - began) / lasts, k = s < 0.5 ? 4 * s ** 3 : 1 - (2 - 2 * s) ** 3 / 2
        const mix = (key: keyof Design) => Math.round((from[key] + (found[key] - from[key]) * k) * 10) / 10
        setMission(m => ({ ...m, design: { altitudeKm: mix('altitudeKm'), inclinationDeg: mix('inclinationDeg'), arrayW: mix('arrayW'), batteryWh: mix('batteryWh') } }))
        await frame()
        if (run.current !== mine) return
      }
    }
    present({ ...mission, design: found }, describeChange(from, found))
  }

  const query = missionToQuery(mission), opening = query === OPENING
  // A mission the visitor made is kept while they look around, so that the pilot request finds it whichever way they come.
  useEffect(() => { if (!opening) rememberMission(query) }, [query, opening])
  const share = async () => {
    try { await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${query}`); setCopied(true) } catch { setCopied(false) }
  }
  const targets = TARGETS.includes(mission.target) || TARGETS.some(t => t.name === mission.target.name) ? TARGETS : [mission.target, ...TARGETS]
  const searching = search?.state === 'searching'

  return (
    <section className="sandbox night" aria-label="Mission sandbox">
      <div className="wrap sandbox-grid">
        <div className="words">{children}</div>

        <div className="stage" data-changed={!opening || undefined}>
          <img srcSet={`${asset('/earth/poster-700.webp')} 700w, ${asset('/earth/poster-1400.webp')} 1400w`} sizes="(min-width: 64rem) min(48vw, 80vh, 46rem), 92vw"
            src={asset('/earth/poster-1400.webp')} alt="" width={1400} height={1400} fetchPriority="high" />
          <canvas ref={canvas} role="img" aria-label={`The Earth, with a day of flight drawn around it and the ground the camera can picture in daylight that day. ${reason}`} />
          <div className="place" ref={targetLabel} data-tone={result.requirements[0].verdict === 'met' ? 'ok' : 'fail'}><i /><span>{mission.target.name}</span></div>
          <div className="place" ref={stationLabel} data-tone="signal"><i /><span>{mission.station.name} station</span></div>
          <p className="note hint">Drag to turn.<br />Click to move<br />the target.</p>
          <p className="note outdated">Your browser cannot draw the Earth again, so this picture still shows the first mission.</p>
        </div>

        <div className="console" id="sandbox">
          <p className="note legend"><span>A small part of IkirereSim, in your browser.</span> <span>The light bands are ground the camera can picture in daylight that day.</span></p>
          <div className="mission">
            <p className="sentence">
              Picture <Pick label="Target" value={mission.target.name} options={targets.map(t => [t.name, t.name])} onChange={name => change({ target: targets.find(t => t.name === name)! })} /> in
              daylight and bring the file home to <Pick label="Ground station" value={mission.station.name} options={STATIONS.map(s => [s.name, s.name])} onChange={name => change({ station: STATIONS.find(s => s.name === name)! })} /> within{' '}
              <Pick label="Deadline" value={String(mission.needs.deadlineHours)} options={DEADLINES.map(h => [String(h), deadline(h)])} onChange={h => change(withDeadline(mission, Number(h)))} />.
            </p>
            <div className="finding">
              <span className="mark" data-tone={result.achieved ? 'ok' : 'fail'}>{result.metCount} of 4 met</span>
              <p className="reason">
                {search?.state === 'none'
                  ? `${search.tried} designs tried, and none meets all four. Allow more time, or receive the file at a station nearer to ${mission.target.name}.`
                  : <>{changed && <>{changed.words} </>}{reason}{query === FLOWN && <> <a href="#flown" className="link">We flew this one in IkirereSim</a></>}</>}
              </p>
            </div>
            <div className="ways">
              {result.achieved
                ? <Link to={`/contact?${query}`} className="button solid">Take this mission to a pilot</Link>
                : <>
                    {enough && !searching && <button type="button" className="button solid" onClick={wait}>Keep the orbit, allow {deadline(enough)}</button>}
                    <button type="button" className={`button ${enough && !searching ? '' : 'solid'}`} onClick={redesign} disabled={searching}>{searching ? `Trying design ${search.tried}` : 'Find a design that works'}</button>
                  </>}
              {changed && <button type="button" className="button" onClick={() => change(changed.before)}>Undo the change</button>}
            </div>
          </div>

          <Sliders mission={mission} onChange={design => change({ design: { ...mission.design, ...design } })} />

          <div className="judgement">
            <Verdicts result={result} />
            <p className="note flex flex-wrap gap-x-5 gap-y-1">
              <button type="button" className="link" onClick={share}>{copied ? 'Link copied' : 'Copy a link to this mission'}</button>
              {!opening && <button type="button" className="link" onClick={() => { change(OPENING_MISSION); goTo(0) }}>Start again</button>}
            </p>
            <p className="sr-only" aria-live="polite">{announced}</p>
          </div>

          <Timeline result={result.shown} day={day} scrubber={scrubber} time={time} doing={doing} playing={playing} onPlay={play} onScrub={goTo} />
        </div>

        <noscript><p className="note model">The controls need JavaScript. Without it, this is the mission the sandbox opens with.</p></noscript>
        <p className="note model">
          A first-order model, computed as you move: gravity with the Earth’s flattening, a cylindrical shadow and a spherical ground. It leaves out drag, attitude, temperature,
          the link budget and the picture itself, all of which IkirereSim models. Earth imagery: NASA Earth Observatory, Blue Marble Next Generation and Black Marble 2016; clouds by
          Reto Stöckli, NASA Goddard Space Flight Center.
        </p>
      </div>
    </section>
  )
}
