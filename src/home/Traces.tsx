/**
 * The battery in three flights of one mission, on one clock: the last hours, around the picture. A crosshair reads all three at
 * one moment, and a table holds the figures. The flight that breaks the limit is drawn in ink, and the ground it breaks is tinted.
 */
import { useState, type CSSProperties } from 'react'
import { FLIGHTS, WINDOW } from '../data/flight'
import { clock, fixed } from '../sandbox/format'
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
  return { s, time: clock(s), light: inShadow(s) ? 'In shadow' : 'In sunlight', charge: FLIGHTS.map(f => `${fixed(chargeAt(f.trace, s))} %`) }
}
const OPENS_AT = Math.round((FLIGHTS[0].lowest.at - from) / STEP)

export default function Traces() {
  // It opens on the moment the story is about: the lowest charge of the flight that fails.
  const [at, setAt] = useState(OPENS_AT)
  const now = readings(at)
  const follow = (e: { currentTarget: HTMLInputElement; clientX: number }) => {
    const box = e.currentTarget.getBoundingClientRect()
    setAt(Math.max(0, Math.min(moments, Math.round(((e.clientX - box.left) / box.width) * moments))))
  }

  return (
    <figure className="traces figure">
      <figcaption>
        <p className="title">Battery charge around the picture</p>
        <p className="reading"><span className="font-mono">{now.time}</span> <span className="text-ink-2">{now.light}</span></p>
      </figcaption>
      <ul className="legend-of-flights">
        {FLIGHTS.map((f, i) => (
          <li key={f.id} data-flight={f.id}><i /><span>{f.short}</span><b data-bad={chargeAt(f.trace, now.s) < floor || undefined}>{now.charge[i]}</b></li>
        ))}
      </ul>
      <div className="plot" style={{ '--at': at / moments } as CSSProperties}>
        {eclipses.map(([start, end]) => <i key={start} className="dark" style={{ left: `${x(Math.max(start, from))}%`, width: `${x(Math.min(end, to)) - x(Math.max(start, from))}%` }} />)}
        <i className="below" style={{ top: `${y(floor)}%` }} />
        {[100, 75, 50, floor, 0].map(t => <b key={t} data-limit={t === floor || undefined} style={{ top: `${y(t)}%` }}>{t}</b>)}
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden>
          {[75, 50].map(t => <path key={t} d={`M0 ${y(t)}H1000`} className="grid-line" />)}
          <path d={`M0 ${y(floor)}H1000`} className="limit" />
          {FLIGHTS.map((f, i) => <path key={f.id} d={paths[i]} className="trace" data-flight={f.id} />).reverse()}
        </svg>
        <em style={{ left: `${x(pictureAt)}%` }}><span>Picture taken</span></em>
        <div className="cross" aria-hidden>{FLIGHTS.map(f => <i key={f.id} data-flight={f.id} style={{ top: `${y(chargeAt(f.trace, now.s))}%` }} />)}</div>
        <input type="range" min={0} max={moments} value={at} onChange={e => setAt(Number(e.target.value))} onPointerMove={e => { if (e.pointerType === 'mouse') follow(e) }}
          aria-label="Moment of the mission" aria-valuetext={`${now.time}. ${now.light}. ${FLIGHTS.map((f, i) => `${f.short}: ${now.charge[i]}`).join('. ')}.`} />
      </div>
      <div className="hours-of-flight" aria-hidden>{WINDOW.marks.map(h => <span key={h} style={{ left: `${x(h * 3600)}%` }}>{h} h</span>)}</div>
      <p className="note mt-3">Percent of a full battery, by hours from the start of the mission. The darker bands are the Earth’s shadow. Below the red line the mission fails its limit of {floor}&nbsp;%.</p>
      <details className="small mt-3">
        <summary className="link w-fit">Show the figures as a table</summary>
        <div className="scroller" tabIndex={0} role="region" aria-label="Battery charge in the three flights">
          <table>
            <thead><tr><th scope="col">Time</th><th scope="col">Light</th>{FLIGHTS.map(f => <th key={f.id} scope="col">{f.short}</th>)}</tr></thead>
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
