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
            <div className="small mt-5 max-w-[38em] space-y-2.5 text-ink-2">
              <p>You do not need a finished design, or a simulation engineer. In a pilot, our team builds the model.</p>
              <p>Already have simulation tools? IkirereSim works beside them. Bring a mission whose answer you already know, and judge it on that.</p>
            </div>
            <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link to="/contact" className="button solid">Request a pilot</Link>
              <span className="small text-ink-2">Planning a national mission? <Link to="/contact#others" className="link text-ink">Talk to us first</Link></span>
            </p>
          </div>
          <div className="border-t-2 border-line-2 pt-5">
            <h3 className="title">You are a partner</h3>
            <p className="mt-1.5 text-ink-2">if you make satellite parts, run ground stations, launch satellites, carry other companies’ payloads, or plan missions for others.</p>
            <p className="small mt-5 text-ink-2">Satellite designers choose their parts and ground stations inside IkirereSim. Tell us what you make or run.</p>
            <p className="mt-7"><Link to="/contact#others" className="button">Talk to us about a partnership</Link></p>
          </div>
          <div className="border-t-2 border-line-2 pt-5">
            <h3 className="title">You are neither</h3>
            <p className="mt-1.5 text-ink-2">if you only want satellite pictures or map data, or a company to build or launch a satellite. We do not sell those.</p>
            <p className="small mt-5 text-ink-2">If someone is building a satellite for you, and you want its design checked, you are a customer.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
