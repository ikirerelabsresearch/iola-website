/**
 * The visitor's own mission, flown for real. The calculator above passes it. IkirereSim flies the attitude as well, and finds that
 * the camera and the solar cells cannot both have their way. The calculator's figure is computed by its own code as the page is built.
 */
import { FLIGHTS, WINDOW } from '../data/flight'
import { fixed, signed } from '../sandbox/format'
import { FLOWN_MISSION } from '../sandbox/link'
import { evaluateMission } from '../sandbox/mission'
import { asset } from '../site'
import Traces from './Traces'

const calculated = evaluateMission(FLOWN_MISSION)
const [earth, twice] = FLIGHTS
const COLUMNS: [string, (f: (typeof FLIGHTS)[number]) => string][] = [
  ['Lowest charge', f => `${fixed(f.lowest.percent)} %`],
  [`Against ${WINDOW.floor} %`, f => signed(f.lowest.percent - WINDOW.floor)],
  ['Broke off to recharge', f => (f.rescues ? `${f.rescues} times` : 'Never')],
  ['Battery', f => `${f.batteryWh} Wh`],
  ['Mass of its parts', f => `${fixed(f.massKg, 2)} kg`],
]

export default function Flown() {
  return (
    <section className="bench band landing" id="flown" aria-labelledby="flown-title">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 id="flown-title" className="heading max-w-[13ch]">Four of four, until it flew.</h2>
            <div className="lead mt-6 max-w-[34em] space-y-4">
              <p>
                Give the mission above a week and the calculator passes it. Kigali is pictured on the fifth day, and the battery never falls below {fixed(calculated.battery.lowestPercent)}&nbsp;%.
              </p>
              <p>
                The calculator assumes that the solar cells face the Sun whenever the camera is idle. IkirereSim flies the attitude. Held with its camera on the Earth, this spacecraft keeps its
                cells turned away, and in 38 hours of sunlight they made nothing. {earth.rescues} times it broke off to recharge. The battery still fell to {fixed(earth.lowest.percent)}&nbsp;%, and the mission
                failed its limit of {WINDOW.floor}&nbsp;%.
              </p>
              <p className="text-ink">
                A battery twice the size meets the limit, for {fixed(twice.massKg - earth.massKg, 2)}&nbsp;kg. Turning the cells to the Sun between pictures meets it with six times that margin, and adds no mass.
              </p>
            </div>
          </div>
          <Traces />
        </div>

        <table className="figure flights">
          <caption className="sr-only">The three flights compared</caption>
          <thead><tr><th scope="col">Flown in IkirereSim</th>{COLUMNS.map(([name]) => <th key={name} scope="col">{name}</th>)}<th scope="col">Verdict</th></tr></thead>
          <tbody>
            {FLIGHTS.map(f => (
              <tr key={f.id}>
                <th scope="row">{f.name}</th>
                {COLUMNS.map(([name, value]) => <td key={name} data-label={name}>{value(f)}</td>)}
                <td><span className="mark" data-tone={f.achieved ? 'ok' : 'fail'}>{f.achieved ? 'Mission achieved' : 'Mission not achieved'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6"><a href={asset('/reports/kigali-in-a-week.html')} className="link">Read IkirereSim’s own report of the flight that failed</a></p>
      </div>
    </section>
  )
}
