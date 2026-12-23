/** Who it is for, right under the first screen: the teams that use IkirereSim, and the companies whose products and services they rely on. */
import { Link } from 'react-router'

export default function Who() {
  return (
    <section className="bench band landing" id="who" aria-labelledby="who-title">
      <div className="wrap">
        <h2 id="who-title" className="heading">Who it is for.</h2>
        <p className="lead mt-4 max-w-[48em]">Know whether a spacecraft design meets its mission requirements before hardware is purchased.</p>
        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-x-16 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
          <div className="border-t-2 border-ink pt-5">
            <h3 className="title">For mission and spacecraft teams</h3>
            <p className="mt-1.5 max-w-[36em]">Organisations that design, procure or operate satellites, and need confidence in a design before capital is committed.</p>
            <ul className="small mt-5 grid gap-x-8 gap-y-1.5 text-ink-2 sm:grid-cols-2">
              <li>Satellite manufacturers</li><li>Mission design teams</li><li>Satellite operators</li><li>Space agencies</li><li>Space start-ups</li><li>Universities and research teams</li>
            </ul>
            <div className="small mt-5 max-w-[38em] space-y-2.5 text-ink-2">
              <p>Start from early requirements or a mature design. Your engineers can run the evaluation with our guidance, or ours can lead it.</p>
              <p>IkirereSim works alongside your existing simulation tools. Benchmark it against a mission whose results you already know.</p>
            </div>
            <p className="mt-7 flex flex-wrap gap-3">
              <Link to="/contact" className="button solid">Request a demo</Link>
              <Link to="/contact?for=evaluation" className="button">Start a pilot</Link>
            </p>
          </div>
          <div className="border-t-2 border-line-2 pt-5">
            <h3 className="title">For ecosystem partners</h3>
            <p className="mt-1.5 text-ink-2">Component manufacturers, ground station operators, launch and hosted-payload providers, and engineering consultancies.</p>
            <p className="small mt-5 text-ink-2">Spacecraft teams select components and ground stations inside IkirereSim. Let’s explore how your products and services could be represented there.</p>
            <p className="mt-7"><Link to="/contact?for=partnership" className="button">Discuss a partnership</Link></p>
          </div>
        </div>
      </div>
    </section>
  )
}
