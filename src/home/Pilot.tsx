/** The last word of the home page: what a pilot is, as an exchange, and where to ask for one. */
import { Link } from 'react-router'
import { PILOT } from '../data/pilot'

export default function Pilot() {
  return (
    <section className="night band" aria-labelledby="pilot">
      <div className="wrap">
        <h2 id="pilot" className="headline max-w-[15ch]">Bring us a mission to validate.</h2>
        <dl className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-x-12 gap-y-8 md:grid-cols-3">
          {PILOT.map(([name, text]) => (
            <div key={name} className="border-t border-line-2 pt-5"><dt className="title">{name}</dt><dd className="mt-2 text-ink-2">{text}</dd></div>
          ))}
        </dl>
        <p className="mt-12"><Link to="/contact" className="button solid">Request a pilot</Link></p>
      </div>
    </section>
  )
}
