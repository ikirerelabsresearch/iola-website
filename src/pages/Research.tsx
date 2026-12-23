import { Link } from 'react-router'
import Closing from '../components/Closing'
import Film from '../components/Film'
import PageHead from '../components/PageHead'

const AREAS: [string, string, 'accent' | 'none', string][] = [
  ['Orbital dynamics and mission simulation', 'Active research', 'accent', 'Propagation, manoeuvres, orbital environments, mission geometry and spacecraft behaviour.'],
  ['Spacecraft systems modelling', 'Active research', 'accent', 'Power, thermal, communications, attitude, payload and the interactions between subsystems.'],
  ['Space domain awareness', 'Active research', 'accent', 'Orbital traffic, conjunction risk, object behaviour and operational context.'],
  ['Autonomous mission systems', 'Research and development', 'none', 'Planning, coordination, decision-making, learning and safe autonomous operations.'],
  ['Simulation-to-flight systems', 'Research and development', 'none', 'Keeping simulation, ground software and flight software technically consistent.'],
]
/** Comparisons the register says have not been made, and the data each one needs. */
const WANTED: [string, string, string][] = [
  ['thermal_network', 'Spacecraft temperatures', 'Temperatures a small satellite recorded in flight, with its orbit, attitude and layout.'],
  ['orbit_propagation', 'Orbit over longer spans, with drag', 'Precise orbits of a satellite in low Earth orbit, with its mass and cross-section.'],
  ['communications_link', 'Ground contact', 'Recorded passes over a real station, with their times and signal strength.'],
  ['attitude_dynamics', 'Attitude and control', 'Telemetry of a real slew: wheel speeds, body rates and pointing.'],
  ['picture_atmosphere', 'Light reaching the camera', 'The same scene computed by an independent radiative transfer code, or measured from above the atmosphere.'],
  ['picture_formation', 'The picture as a whole', 'A picture taken in orbit by a camera whose optics and detector are documented.'],
  ['sar_picture_formation', 'The radar picture as a whole', 'A radar scene that includes a calibrated reflector.'],
]

export default function Research() {
  return (
    <>
      <section className="bench" aria-label="Introduction">
        <PageHead title="Research must change what we can build.">
          Our research strengthens the engineering software we build. We focus on problems where a better model, algorithm or architecture improves how satellite missions are designed, analysed and operated.
        </PageHead>
        <div className="wrap pb-[clamp(4.5rem,9vw,8.5rem)]">
          <h2 className="sr-only">Research areas</h2>
          <dl className="rows">
            {AREAS.map(([name, status, tone, text]) => (
              <div key={name} className="grid gap-x-10 gap-y-2 py-7 lg:grid-cols-[1.15fr_1.35fr_14rem] lg:items-baseline">
                <dt className="title">{name}</dt>
                <dd className="text-ink-2">{text}</dd>
                <dd className="mark lg:justify-self-end" data-tone={tone}>{status}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="night band" aria-labelledby="wanted">
        <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.55fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="wanted" className="heading max-w-[15ch]">Collaborate on independent model validation.</h2>
            <div className="lead mt-6 max-w-[32em] space-y-4">
              <p>We invite operators, laboratories and universities to correlate IkirereSim’s models with measured data. These studies are our priorities.</p>
            </div>
            <a href="mailto:research@ikirere.com?subject=Validation%20study%20proposal" className="button solid mt-8">Propose a validation study</a>
          </div>
          <ul className="rows">
            {WANTED.map(([id, name, data]) => (
              <li key={id}>
                <Link to={`/evidence#${id}`} className="group block py-5">
                  <h3 className="title underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-line-2">{name}</h3>
                  <p className="mt-1 text-ink-2">{data}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bench sheet band" aria-labelledby="with-us">
        <div className="wrap grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.55fr]">
          <h2 id="with-us" className="heading">Research with us</h2>
          <div className="max-w-[40em] text-ink-2">
            <p>We collaborate with universities, laboratories, aerospace teams and independent researchers. We are most interested in work that produces validated models, real mission studies, experimental results, publishable technical work, and systems that can move toward operational use.</p>
            <p className="mt-4">Tell us the problem, the data you have and what a useful result would look like.</p>
            <a href="mailto:research@ikirere.com?subject=Research%20collaboration" className="button mt-8">research@ikirere.com</a>
          </div>
        </div>
      </section>

      <section id="orbit" className="bench band landing" aria-labelledby="orbit-title">
        <div className="wrap">
          <p className="lead mb-[clamp(2.5rem,5vw,4rem)] border-b border-line pb-6 text-ink">Research platforms</p>
          <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.35fr]">
            <div>
              <h2 id="orbit-title" className="heading">IkirereOrbit</h2>
              <p className="lead mt-1 text-ink">Orbital awareness</p>
              <p className="mt-6 max-w-[34em] text-ink-2">Track satellites and debris, assess close approaches, and maintain a view of the environment around a spacecraft.</p>
              <p className="mt-7"><a href="https://orbit.ikirere.com" target="_blank" rel="noopener" className="button">Open IkirereOrbit</a></p>
            </div>
            <Film name="ikirere-orbit" title="IkirereOrbit: following objects in orbit" length="1:00" />
          </div>
          <div id="mesh" className="scroll-mt-8 mt-[clamp(4rem,8vw,7rem)] grid gap-x-16 gap-y-6 border-t border-line pt-[clamp(3rem,5vw,4.5rem)] lg:grid-cols-[1fr_1.35fr]">
            <div>
              <h2 className="heading">IkirereMesh</h2>
              <p className="lead mt-1 text-ink">Bounded autonomy</p>
            </div>
            <p className="max-w-[40em] text-ink-2">A research programme on how satellites can plan and coordinate within set safety limits, and how to verify afterwards that every decision stayed inside them.</p>
          </div>
        </div>
      </section>

      <Closing title="See the evidence behind IkirereSim." to="/evidence" action="Verification &amp; validation">Every model in the current release: what it computes, how it was verified and the scope of that verification.</Closing>
    </>
  )
}
