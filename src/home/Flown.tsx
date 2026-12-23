/**
 * One reference mission simulated three times: the design that the calculator above passes, and two ways to put right what the simulation found.
 * The figures come from the recorded runs, and tests/sandbox.test.ts holds the words to them.
 */
import { Link } from 'react-router'
import { FLIGHTS, WINDOW } from '../data/flight'
import { fixed } from '../sandbox/format'
import { asset } from '../site'
import Traces from './Traces'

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
                Give the satellite at the top of this page a week to image Kigali, and the quick estimate passes it on every requirement: the image is captured and delivered, and the battery
                stays above its limit.
              </p>
              <p>
                The full IkirereSim simulation found a problem. The battery fell to {fixed(first.lowest.percent)}&nbsp;%, below the {WINDOW.floor}&nbsp;% the mission allows, because the solar arrays faced away
                from the Sun while the camera stayed pointed at the Earth.
              </p>
              <p>
                Two design changes were simulated. Doubling the battery capacity met the requirement and added {fixed(twice.massKg - first.massKg, 2)}&nbsp;kg. Pointing the arrays at the Sun between images
                performed better, with a minimum charge of {fixed(sun.lowest.percent)}&nbsp;%, and added no mass.
              </p>
              <p className="text-ink">That is the decision IkirereSim supports: identify the fault, compare the fixes and choose the better one before hardware is purchased.</p>
            </div>
          </div>
          <Traces />
        </div>
        <p className="mt-[clamp(2.5rem,4vw,3.5rem)] flex flex-wrap gap-x-7 gap-y-3">
          <a href={asset('/reports/kigali-in-a-week.html')} className="link">Read the engineering report for the initial design</a>
          <Link to="/evidence" className="link">Model coverage and validation</Link>
        </p>
      </div>
    </section>
  )
}
