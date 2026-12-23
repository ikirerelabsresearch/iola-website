/** The last word of the home page: see the software, or put it to work on a mission of your own. */
import { Link } from 'react-router'
import { PILOT } from '../data/pilot'

export default function Pilot() {
  return (
    <section className="bench band" aria-labelledby="pilot">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.15fr]">
          <h2 id="pilot" className="heading max-w-[17ch]">Validate your next mission with IkirereSim.</h2>
          <p className="lead max-w-[34em]">Bring your mission requirements. Evaluate your design against them. Make better-informed engineering decisions before manufacturing.</p>
        </div>
        <dl className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-x-12 gap-y-8 md:grid-cols-3">
          {PILOT.map(([name, text]) => (
            <div key={name} className="border-t border-line-2 pt-5"><dt className="title">{name}</dt><dd className="mt-2 text-ink-2">{text}</dd></div>
          ))}
        </dl>
        <p className="mt-12 flex flex-wrap items-center gap-x-3 gap-y-5">
          <Link to="/contact" className="button solid">Request a demo</Link>
          <Link to="/contact?for=evaluation" className="button">Start a pilot</Link>
          <Link to="/contact?for=licensing" className="link sm:ml-4">Discuss enterprise licensing</Link>
        </p>
      </div>
    </section>
  )
}
