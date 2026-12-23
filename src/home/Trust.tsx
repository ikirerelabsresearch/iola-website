/** What the numbers rest on: the ladder of evidence, three measured residuals, and what is not modelled at all. */
import { Link } from 'react-router'
import Ladder from '../components/Ladder'
import { countAt, MODELS } from '../data/models'

const word = (n: number) => ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? String(n)
const MEASURED: [string, string, string][] = [
  ['11 m', 'Orbit against SGP4', 'After ten minutes, for one orbit without drag'],
  ['0.05 dB', 'Link budget against a published one', 'The largest difference in any term, for one uplink'],
  ['0.2 %', 'Ground resolution against two real cameras', 'From their published figures, looking straight down'],
]

export default function Trust() {
  return (
    <section className="bench band" aria-labelledby="trust">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 id="trust" className="heading max-w-[14ch]">How far to trust each number.</h2>
            <div className="lead mt-6 max-w-[33em] space-y-4">
              <p>
                A result is only as good as the models under it, so IkirereSim shows its evidence for every one. Of {MODELS.length} models, {word(countAt('reference'))} have
                been measured against an independent reference, {countAt('analytical')} against closed-form solutions, and {word(countAt('unverified'))} not at all.
              </p>
              <p>None has been compared with flight. When one has, the top of this ladder will show it, and not before.</p>
            </div>
            <Link to="/evidence" className="button mt-8">Read the full register</Link>
          </div>
          <Ladder />
        </div>

        <dl className="mt-20 grid gap-x-16 gap-y-10 border-t border-line pt-10 md:grid-cols-3">
          {MEASURED.map(([figure, what, scope]) => (
            <div key={what} className="flex flex-col">
              <dt className="order-2 mt-3 font-medium">{what}</dt>
              <dd className="order-1 text-[clamp(2.4rem,4vw,3.4rem)] leading-none font-medium tracking-[-0.03em]">{figure}</dd>
              <dd className="small order-3 mt-1 text-ink-2">{scope}</dd>
            </div>
          ))}
        </dl>
        <p className="small mt-12 max-w-[62em] text-ink-2">
          Some things are not modelled at all, and the application says so: radiation, the temperature of single components, the weather on the day. It gives the distance and
          time of a close approach but no probability of collision, because the public catalogue does not state the uncertainty that would need.
        </p>
      </div>
    </section>
  )
}
