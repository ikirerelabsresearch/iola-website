/** Who it is for, right under the first screen: a customer, a partner, or neither. Each heading runs on into its text, so that one glance is enough. */
import { Link } from 'react-router'

export default function Who() {
  return (
    <section className="bench band landing" id="who" aria-labelledby="who-title">
      <div className="wrap">
        <h2 id="who-title" className="heading">Who it is for.</h2>
        <p className="lead mt-4 max-w-[48em]">IkirereSim answers one question before any hardware is bought: will this satellite do its job?</p>
        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-x-12 gap-y-12 lg:grid-cols-[1.35fr_1fr_1fr]">
          <div className="border-t-2 border-ink pt-5">
            <h3 className="title">You are a customer</h3>
            <p className="mt-1.5 max-w-[34em]">if you design, build, buy or operate satellites, and need to know that a design will do its job before the money is spent.</p>
            <ul className="small mt-5 grid gap-x-8 gap-y-1.5 text-ink-2 sm:grid-cols-2">
              <li>Satellite manufacturers</li><li>Mission design teams</li><li>Satellite operators</li><li>Space agencies</li><li>Start-ups with a first satellite</li><li>Universities and research teams</li>
            </ul>
            <p className="small mt-5 max-w-[36em] text-ink-2">You do not need a finished design, or a simulation engineer. In a pilot, our team builds the model.</p>
            <p className="mt-6"><Link to="/contact" className="button solid">Request a pilot</Link></p>
          </div>
          <div className="border-t-2 border-line-2 pt-5">
            <h3 className="title">You are a partner</h3>
            <p className="mt-1.5 text-ink-2">if you work with those same people: you make satellite parts, run ground stations, launch or host satellites, or engineer missions for others.</p>
            <p className="mt-6"><Link to="/contact#others" className="button">Talk to us about a partnership</Link></p>
          </div>
          <div className="border-t-2 border-line-2 pt-5">
            <h3 className="title">You are neither</h3>
            <p className="mt-1.5 text-ink-2">if you are looking for satellite pictures or map data, or for someone to build or launch a satellite for you. We do not sell those.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
