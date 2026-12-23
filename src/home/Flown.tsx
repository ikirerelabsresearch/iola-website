/**
 * One mission flown three times: the design that the calculator above passes, and two ways to put right what the flight found. Told
 * for a reader who has never designed a satellite. The figures come from the recorded runs, and tests/sandbox.test.ts holds the words to them.
 */
import { Link } from 'react-router'
import { FLIGHTS, WINDOW } from '../data/flight'
import { fixed } from '../sandbox/format'
import { asset } from '../site'
import Traces from './Traces'
import { DESIGNS } from './designs'

const [first, twice, sun] = FLIGHTS

export default function Flown() {
  return (
    <section className="bench band landing" id="flown" aria-labelledby="flown-title">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 id="flown-title" className="heading"><span className="block">The estimate said yes.</span> <span className="block">The simulation said no.</span></h2>
            <div className="lead mt-6 max-w-[34em] space-y-4">
              <p>
                Give the satellite at the top of this page a week to photograph Kigali, and the quick estimate says that it will do the job: the picture is taken, it reaches the ground, and
                the battery stays charged.
              </p>
              <p>
                Then we flew it in IkirereSim. The battery fell to {fixed(first.lowest.percent)}&nbsp;%, when the mission allows no less than {WINDOW.floor}&nbsp;%. While the satellite kept its camera on the
                Earth, its solar cells faced away from the Sun.
              </p>
              <p>
                There were two ways to put it right. A battery twice the size was enough, and added {fixed(twice.massKg - first.massKg, 2)}&nbsp;kilograms. Turning the solar cells to the Sun between pictures
                did better, with {fixed(sun.lowest.percent)}&nbsp;% left at the lowest point, and added nothing.
              </p>
              <p className="text-ink">This is what IkirereSim is for. The fault was found, and the lighter way to mend it, before anyone had bought a battery.</p>
            </div>
          </div>
          <Traces />
        </div>

        <table className="figure flights">
          <caption className="sr-only">One satellite, three flights</caption>
          <thead><tr><th scope="col">One satellite, three flights</th><th scope="col">Lowest battery charge</th><th scope="col">Mass added</th><th scope="col">Result</th></tr></thead>
          <tbody>
            {FLIGHTS.map(f => (
              <tr key={f.id}>
                <th scope="row">{DESIGNS[f.id].name}</th>
                <td data-label="Lowest battery charge">{fixed(f.lowest.percent)} %</td>
                <td data-label="Mass added">{f.massKg === first.massKg ? 'None' : `${fixed(f.massKg - first.massKg, 2)} kg`}</td>
                <td><span className="mark" data-tone={f.achieved ? 'ok' : 'fail'}>{f.achieved ? 'Mission achieved' : 'Mission not achieved'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
          <a href={asset('/reports/kigali-in-a-week.html')} className="link">Read the engineering report of the flight that failed</a>
          <Link to="/evidence" className="link">See how IkirereSim was checked</Link>
        </p>
      </div>
    </section>
  )
}
