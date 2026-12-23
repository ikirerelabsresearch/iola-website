/** The last word of the home page: what a pilot is, as an exchange, and where to ask for one. */
import { Link } from 'react-router'
import { PILOT } from '../data/pilot'

export default function Pilot() {
  return (
    <section className="bench band" aria-labelledby="pilot">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.15fr]">
          <h2 id="pilot" className="heading max-w-[14ch]">Bring us a mission to validate.</h2>
          <p className="lead max-w-[34em]">A pilot puts IkirereSim to work on a mission of your own. You do not have to install or learn anything: our team builds the mission, flies it, and goes through the results with you.</p>
        </div>
        <dl className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-x-12 gap-y-8 md:grid-cols-3">
          {PILOT.map(([name, text]) => (
            <div key={name} className="border-t border-line-2 pt-5"><dt className="title">{name}</dt><dd className="mt-2 text-ink-2">{text}</dd></div>
          ))}
        </dl>
        <p className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-5">
          <Link to="/contact" className="button solid">Request a pilot</Link>
          <Link to="/contact#others" className="link">Talk to us about a partnership</Link>
          <Link to="/systems#needs" className="link">Run IkirereSim yourself</Link>
        </p>
      </div>
    </section>
  )
}
