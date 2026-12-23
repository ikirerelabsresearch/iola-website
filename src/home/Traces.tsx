/**
 * The battery in three flights of one mission, on one clock: the last hours, around the picture. The key gives the lowest charge of each
 * whole flight, as the table below does. A crosshair reads all three at one moment instead. The flight that breaks the limit is drawn in ink.
 */
import { useState, type CSSProperties } from 'react'
import { FLIGHTS, WINDOW } from '../data/flight'
import { fixed } from '../sandbox/format'
import { DESIGNS } from './designs'
import './traces.css'

const { from, to, floor, eclipses, pictureAt } = WINDOW
const STEP = 60, moments = Math.round((to - from) / STEP)
const LOW = 0, HIGH = 100
const x = (s: number) => (100 * (s - from)) / (to - from), y = (percent: number) => (100 * (HIGH - percent)) / (HIGH - LOW)

type Trace = (typeof FLIGHTS)[number]['trace']
/** The charge at any second of the window, along the straight line between the samples on either side. */
function chargeAt({ seconds, percent }: Trace, s: number) {
  const next = Math.max(1, seconds.findIndex(t => t >= s)), before = seconds[next - 1]
  return percent[next - 1] + ((percent[next] - percent[next - 1]) * (s - before)) / (seconds[next] - before)
}
const line = ({ seconds, percent }: Trace) => 'M' + seconds.map((s, i) => `${(10 * x(s)).toFixed(1)} ${y(percent[i]).toFixed(2)}`).join('L')
const paths = FLIGHTS.map(f => line(f.trace))
const inShadow = (s: number) => eclipses.some(([start, end]) => s >= start && s < end)
const readings = (i: number) => {
  const s = from + i * STEP
  return { s, time: `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`, light: inShadow(s) ? 'In shadow' : 'In sunlight', charge: FLIGHTS.map(f => `${fixed(chargeAt(f.trace, s))} %`) }
}
/** Where the keyboard takes hold of the chart: the lowest charge of the flight that fails. */
const OPENS_AT = Math.round((FLIGHTS[0].lowest.at - from) / STEP)
const spoken = (r: ReturnType<typeof readings>) => `After ${r.time}. ${r.light}. ${FLIGHTS.map((f, i) => `${DESIGNS[f.id].short}: ${r.charge[i]}`).join('. ')}.`

export default function Traces() {
  /** The minute the crosshair stands on, or null while nobody is reading the chart. */
  const [at, setAt] = useState<number | null>(null)
  const now = at === null ? null : readings(at)
  const follow = (e: { currentTarget: HTMLInputElement; clientX: number }) => {
    const box = e.currentTarget.getBoundingClientRect()
    setAt(Math.max(0, Math.min(moments, Math.round(((e.clientX - box.left) / box.width) * moments))))
  }

  return (
    <figure className="traces figure">
      <figcaption>
        <p className="title">How full the battery is</p>
        <p className="reading text-ink-2">{now ? `After ${now.time}, ${now.light.toLowerCase()}` : 'Lowest in the whole flight'}</p>
      </figcaption>
      <ul className="legend-of-flights">
        {FLIGHTS.map((f, i) => (
          <li key={f.id} data-flight={f.id}><i /><span>{DESIGNS[f.id].short}</span><b data-bad={(now ? chargeAt(f.trace, now.s) : f.lowest.percent) < floor || undefined}>{now ? now.charge[i] : `${fixed(f.lowest.percent)} %`}</b></li>
        ))}
      </ul>
      <div className="plot" style={{ '--at': (at ?? 0) / moments } as CSSProperties}>
        {eclipses.map(([start, end]) => <i key={start} className="dark" style={{ left: `${x(Math.max(start, from))}%`, width: `${x(Math.min(end, to)) - x(Math.max(start, from))}%` }} />)}
        <i className="below" style={{ top: `${y(floor)}%` }} />
        {[100, 75, 50, floor, 0].map(t => <b key={t} data-limit={t === floor || undefined} style={{ top: `${y(t)}%` }}>{t}</b>)}
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden>
          {[75, 50].map(t => <path key={t} d={`M0 ${y(t)}H1000`} className="grid-line" />)}
          <path d={`M0 ${y(floor)}H1000`} className="limit" />
          {FLIGHTS.map((f, i) => <path key={f.id} d={paths[i]} className="trace" data-flight={f.id} />).reverse()}
        </svg>
        <em style={{ left: `${x(pictureAt)}%` }}><span>Picture taken</span></em>
        {now && <div className="cross" aria-hidden>{FLIGHTS.map(f => <i key={f.id} data-flight={f.id} style={{ top: `${y(chargeAt(f.trace, now.s))}%` }} />)}</div>}
        <input type="range" min={0} max={moments} value={at ?? OPENS_AT} onChange={e => setAt(Number(e.target.value))} onPointerMove={e => { if (e.pointerType === 'mouse') follow(e) }} onPointerLeave={e => { if (e.pointerType === 'mouse') setAt(null) }}
          onFocus={() => setAt(m => m ?? OPENS_AT)} onBlur={() => setAt(null)}
          aria-label="Moment of the mission" aria-valuetext={spoken(readings(at ?? OPENS_AT))} />
      </div>
      <div className="hours-of-flight" aria-hidden>{WINDOW.marks.map(h => <span key={h} style={{ left: `${x(h * 3600)}%` }}>{h} h</span>)}</div>
      <p className="note mt-3">In percent, over the last hours of the mission. In the darker bands the satellite is in the Earth’s shadow and makes no power. Below the red line the mission fails.</p>
      <details className="small mt-3">
        <summary className="link w-fit">Show the figures as a table</summary>
        <div className="scroller" tabIndex={0} role="region" aria-label="How full the battery is with each design">
          <table>
            <thead><tr><th scope="col">Time</th><th scope="col">Light</th>{FLIGHTS.map(f => <th key={f.id} scope="col">{DESIGNS[f.id].short}</th>)}</tr></thead>
            <tbody>
              {Array.from({ length: Math.floor(moments / 10) + 1 }, (_, i) => readings(i * 10)).map(r => (
                <tr key={r.s}><th scope="row">{r.time}</th><td>{r.light}</td>{r.charge.map((c, i) => <td key={FLIGHTS[i].id}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
