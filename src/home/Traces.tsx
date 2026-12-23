/**
 * Three signals of the recorded run on one clock: how warm the equipment is, what the solar array makes, and the battery.
 * Read top to bottom they are cause and effect. A crosshair reads all three at one moment, and a table holds the figures.
 */
import { useState, type CSSProperties, type ReactNode } from 'react'
import { flight } from '../data/flight'
import { clock, fixed } from '../sandbox/format'
import './traces.css'

const { end, eclipses, battery, coldFrom } = flight
const { power } = flight
const { seconds, temperatureC, batteryPercent } = flight.samples
const last = seconds.length - 1
const left = (s: number) => `${((100 * s) / end).toFixed(2)}%`

type Series = readonly number[]
type Scale = (value: number) => number
const scale = (low: number, high: number): Scale => value => (100 * (high - value)) / (high - low)
const points = (at: Series, values: Series, y: Scale) => values.map((v, i) => `${((1000 * at[i]) / end).toFixed(1)} ${y(v).toFixed(2)}`)
const line = (at: Series, values: Series, y: Scale) => 'M' + points(at, values, y).join('L')
/** The area between two series, walked out along the upper one and back along the lower. */
const area = (at: Series, upper: Series, lower: Series, y: Scale) => `${line(at, upper, y)}L${points(at, lower, y).reverse().join('L')}Z`

/** A power figure at any second, along the straight line between the samples on either side. */
function powerAt(values: Series, s: number) {
  const next = Math.max(1, power.seconds.findIndex(t => t >= s)), from = power.seconds[next - 1]
  return values[next - 1] + ((values[next] - values[next - 1]) * (s - from)) / (power.seconds[next] - from)
}

const limit = battery.chargeLimitC
const taken: Series = power.generatedW.map((w, i) => w - power.refusedW[i])
const warmth = scale(-19, 26), watts = scale(0, 48), charge = scale(72, 103)
const paths = {
  temperature: line(seconds, temperatureC, warmth),
  cold: area(seconds, temperatureC.map(() => limit), temperatureC.map(t => Math.min(t, limit)), warmth),
  taken: area(power.seconds, taken, taken.map(() => 0), watts),
  refused: area(power.seconds, power.generatedW, taken, watts),
  battery: line(seconds, batteryPercent, charge),
}

function Strip({ name, unit, ticks, y, children, notes }: { name: string; unit: string; ticks: number[]; y: Scale; children: ReactNode; notes?: ReactNode }) {
  return (
    <div className="strip">
      <p>{name}<span>{unit}</span></p>
      <div className="plot">
        {eclipses.map(e => <i key={e.start} style={{ left: left(e.start), width: left(e.end - e.start) }} />)}
        {ticks.map(t => <b key={t} style={{ top: `${y(t)}%` }}>{t < 0 ? `−${-t}` : t}</b>)}
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden>
          {ticks.map(t => <path key={t} d={`M0 ${y(t)}H1000`} className="grid-line" />)}
          {children}
        </svg>
        {notes}
      </div>
    </div>
  )
}

const inShadow = (s: number) => eclipses.some(e => s >= e.start && s < e.end)
const readings = (i: number) => ({
  time: clock(seconds[i]), light: inShadow(seconds[i]) ? 'In shadow' : 'In sunlight', temperature: `${fixed(temperatureC[i])} °C`,
  made: `${fixed(powerAt(power.generatedW, seconds[i]))} W`, refused: `${fixed(powerAt(power.refusedW, seconds[i]))} W`, battery: `${fixed(batteryPercent[i])} %`,
})

export default function Traces() {
  // It opens a few minutes after the sunlight returns, on the moment the story is about.
  const [at, setAt] = useState(110)
  const now = readings(at)
  const follow = (e: { currentTarget: HTMLInputElement; clientX: number }) => {
    const box = e.currentTarget.getBoundingClientRect()
    setAt(Math.max(0, Math.min(last, Math.round((((e.clientX - box.left) / box.width) * end) / 60))))
  }

  return (
    <figure className="traces figure">
      <figcaption>
        <p className="title">Two hours aboard, from the recorded run</p>
        <dl>
          <div><dt>Time</dt><dd>{now.time}</dd></div>
          <div><dt>Equipment</dt><dd>{now.temperature}</dd></div>
          <div><dt>Array makes</dt><dd>{now.made}</dd></div>
          <div data-bad={powerAt(power.refusedW, seconds[at]) > 0.1 || undefined}><dt>Turned away</dt><dd>{now.refused}</dd></div>
          <div><dt>Battery</dt><dd>{now.battery}</dd></div>
        </dl>
      </figcaption>
      <div className="strips" style={{ '--at': seconds[at] / end } as CSSProperties}>
        <Strip name="Equipment temperature" unit="°C" ticks={[20, 0]} y={warmth} notes={<>
          <em data-on="wide" style={{ left: left(eclipses[1].start), top: 0 }}>In the Earth’s shadow</em>
          <em data-tone="fail" style={{ left: '0.6rem', top: `${warmth(0)}%` }}>Below 0 °C this battery must not be charged</em>
        </>}>
          <path d={paths.cold} fill="var(--fail)" opacity=".2" />
          <path d={`M0 ${warmth(0)}H1000`} stroke="var(--fail)" className="limit" />
          <path d={paths.temperature} stroke="var(--ink)" className="trace" />
        </Strip>
        <Strip name="Power from the array" unit="W" ticks={[40, 20, 0]} y={watts} notes={<>
          <em data-on="phone" style={{ left: left(eclipses[1].start), width: left(eclipses[1].end - eclipses[1].start), top: 0 }}>In the Earth’s shadow</em>
          <em data-tone="signal" style={{ left: left(900), top: `${watts(35)}%`, transform: 'translateY(-100%)' }}>Used or stored</em>
          <em data-tone="fail" style={{ right: `calc(100% - ${left(eclipses[1].end)} + .5rem)`, top: `${watts(24)}%`, textAlign: 'right' }}>Turned away</em>
        </>}>
          <path d={paths.taken} fill="var(--signal)" />
          <path d={paths.refused} fill="var(--fail)" stroke="var(--bg)" strokeWidth="1.5" />
        </Strip>
        <Strip name="Battery charge" unit="%" ticks={[100, 90, 80]} y={charge} notes={
          <em data-over style={{ right: 0, top: `${charge(batteryPercent[last])}%` }}>No charge taken</em>
        }>
          <path d={paths.battery} stroke="var(--signal)" className="trace" />
        </Strip>
        <div className="clock-axis" aria-hidden>{[0, 1800, 3600, 5400, 7200].map(s => <span key={s} style={{ left: left(s) }}>{clock(s).slice(0, 5)}</span>)}</div>
        <div className="cross" aria-hidden />
        <input type="range" min={0} max={last} value={at} onChange={e => setAt(Number(e.target.value))} onPointerMove={e => { if (e.pointerType === 'mouse') follow(e) }}
          aria-label="Moment of the run" aria-valuetext={`${now.time}. ${now.light}. Equipment ${now.temperature}. Array makes ${now.made}, ${now.refused} turned away. Battery ${now.battery}.`} />
      </div>
      <p className="note why">
        In sunlight the power comes and goes. While the camera faces the ground, the cells face away from the Sun; when the battery falls to 90 % the spacecraft turns them to the Sun until it is full.
      </p>
      <details className="small">
        <summary className="link w-fit">Show the figures as a table</summary>
        <div className="scroller" tabIndex={0} role="region" aria-label="Figures of the recorded run">
          <table>
            <thead><tr><th scope="col">Time</th><th scope="col">Light</th><th scope="col">Equipment</th><th scope="col">Array makes</th><th scope="col">Turned away</th><th scope="col">Battery</th></tr></thead>
            <tbody>
              {seconds.map((s, i) => i % 5 === 0 && ((r = readings(i)) => (
                <tr key={s} data-bad={s >= coldFrom || undefined}><th scope="row">{r.time}</th><td>{r.light}</td><td>{r.temperature}</td><td>{r.made}</td><td>{r.refused}</td><td>{r.battery}</td></tr>
              ))())}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
