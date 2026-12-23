/**
 * The visitor's mission, flown for real. The browser's column is computed by the sandbox's own code as the page is built, so
 * it can never drift from what the sandbox above says; the other column is copied from a recorded run of IkirereSim.
 */
import { flight } from '../data/flight'
import { clock, fixed, whole } from '../sandbox/format'
import { OPENING_MISSION } from '../sandbox/link'
import { evaluateMission } from '../sandbox/mission'
import Traces from './Traces'

/** The design "Show me the fix" arrives at for the opening mission, and the one the recorded run flew. */
const browser = evaluateMission({ ...OPENING_MISSION, design: { ...OPENING_MISSION.design, inclinationDeg: 3 } })
const { picture, deliveredAt, contacts, eclipses, battery } = browser
const flownPart = battery.percent.slice(0, Math.ceil(flight.end / battery.stepS))

const COMPARED: [string, string, string][] = [
  ['Picture of Kigali taken', clock(picture!.best), clock(flight.pictureAt)],
  ['File received in Kigali', clock(deliveredAt!), clock(flight.deliveredAt)],
  ['Station comes into reach', clock(contacts[0].start), clock(flight.contactStart)],
  ['Spacecraft enters the Earth’s shadow', clock(eclipses[1].start), clock(flight.eclipses[1].start)],
  ['Camera’s angle from straight down', `${fixed(picture!.offNadirDeg, 2)}°`, `${fixed(flight.offNadirDeg, 2)}°`],
  ['Lowest battery charge', `${fixed(Math.min(...flownPart))} %`, `${fixed(flight.lowestBatteryPercent)} %`],
]

export default function Flown() {
  const { afterEclipse, recorded, pixels } = flight
  return (
    <section className="bench band" aria-labelledby="flown">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 id="flown" className="heading max-w-[16ch]">The same mission, flown in IkirereSim.</h2>
            <p className="lead mt-6 max-w-[34em]">
              Your browser answers in milliseconds because it leaves most of the physics out. We took the design it finds for Kigali and flew it in
              IkirereSim {flight.version}, second by second, with drag, attitude, heat and a working radio link.
            </p>
          </div>
          <div>
            <table className="figure">
              <caption className="small mb-3 text-left text-ink-2">Never more than 14 seconds apart</caption>
              <thead className="note">
                <tr><th scope="col" className="pb-2">From the start of the mission</th><th scope="col" className="pb-2 text-right">Your browser</th><th scope="col" className="pb-2 text-right">IkirereSim</th></tr>
              </thead>
              <tbody className="rows">
                {COMPARED.map(([name, mine, theirs]) => (
                  <tr key={name}><th scope="row" className="py-2.5 pr-4">{name}</th><td className="py-2.5 text-right text-ink-2">{mine}</td><td className="py-2.5 pl-4 text-right font-medium">{theirs}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-24 grid gap-x-16 gap-y-6 md:mt-32 lg:grid-cols-[1fr_1.15fr]">
          <h3 className="heading max-w-[15ch]">Then it found what no one had asked about.</h3>
          <div className="lead max-w-[36em] space-y-4">
            <p>
              Every requirement was met. But in the Earth’s shadow the equipment cooled to {fixed(flight.lowestTemperatureC)}&nbsp;°C, and this battery must not
              be charged below 0&nbsp;°C. When the sunlight came back the array made {fixed(afterEclipse.generated)}&nbsp;Wh, the spacecraft used {fixed(afterEclipse.used)}&nbsp;Wh,
              and the other {fixed(afterEclipse.lost)}&nbsp;Wh was turned away.
            </p>
            <p className="text-ink">A list of requirements would have passed this spacecraft. The run shows that its battery needs a heater or a wider temperature range, while that is still a change to a file.</p>
          </div>
        </div>

        <div className="mt-14"><Traces /></div>

        <div className="mt-14 grid gap-x-16 gap-y-8 border-t border-line pt-8 md:grid-cols-2">
          <div>
            <p className="mark" data-tone="signal">Analytical</p>
            <p className="small mt-2 max-w-[44em] text-ink-2">
              These temperatures come from a simplified thermal model that has not been compared with flight data. The application says so where they appear, and so do we.
            </p>
          </div>
          <div>
            <p className="mark" data-tone="ok">Repeatable</p>
            <p className="small mt-2 max-w-[44em] text-ink-2">
              We flew the mission twice on one computer. All {whole(recorded.samples)} samples of {recorded.quantities} recorded quantities came out identical, and so
              did all {fixed((pixels.across * pixels.along) / 1e6)} million pixels of the picture.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
