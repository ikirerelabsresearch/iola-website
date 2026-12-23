/** What IkirereSim is, for a visitor who has never heard of it: one sentence, four steps, and the page the steps end on. */
import { Link } from 'react-router'
import Screen from '../components/Screen'
import { asset } from '../site'

const STEPS: [string, string][] = [
  ['Define', 'State the objective, the ground it concerns and the requirements the mission will be judged against.'],
  ['Configure', 'Assemble the spacecraft from a catalogue of 121 parts. Mass, power and data budgets follow every change.'],
  ['Simulate', 'Fly it. Orbit, attitude, power, temperature, data and ground contact run together on one clock.'],
  ['Evaluate', 'Read met or not met for each requirement, with the margin and the reason. Change one thing and compare.'],
]

export default function Product() {
  return (
    <section className="bench sheet band" aria-labelledby="product">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.15fr]">
          <h2 id="product" className="heading max-w-[16ch]">Make better decisions before the expensive ones.</h2>
          <div className="max-w-[37em]">
            <p className="lead">
              IkirereSim flies one spacecraft through one mission, second by second, and judges the flight against your requirements. It is made for satellite builders, space
              agencies and research teams, runs on your own computer and needs no network to fly.
            </p>
            <p className="mt-7 flex flex-wrap gap-3">
              <a href={asset('/reports/kigali-in-a-week.html')} className="button">Read a mission report</a>
              <Link to="/systems#film" className="button">Watch the film</Link>
            </p>
          </div>
        </div>

        <ol className="mt-[clamp(2.75rem,5vw,4rem)] grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([name, text]) => (
            <li key={name} className="border-t border-line-2 pt-4"><h3 className="title">{name}</h3><p className="small mt-1.5 text-ink-2">{text}</p></li>
          ))}
        </ol>

        <div className="window mt-12"><Screen name="requirements" /></div>
        <p className="note mt-4">IkirereSim 1.6.1 for Windows, released on 20 November 2026, showing the mission below. <Link to="/updates" className="link">All updates</Link></p>
      </div>
    </section>
  )
}
