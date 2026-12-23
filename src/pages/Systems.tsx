import { Link } from 'react-router'
import Closing from '../components/Closing'
import Film from '../components/Film'
import Screen, { type ScreenName } from '../components/Screen'
import { MODELS } from '../data/models'
import { asset } from '../site'
import './systems.css'

type Fact = [string, string]
const STEPS: { id: string; name: string; ask: string; body: string; screen: ScreenName; second?: ScreenName; facts: Fact[] }[] = [
  {
    id: 'mission', name: 'Mission', ask: 'What job, and why', screen: 'requirements',
    body: 'A mission begins as a sentence: what it must achieve, and over which ground. IkirereSim holds it as numbered requirements that a run can be judged against, and lists every value the calculations will use.',
    facts: [
      ['Requirements by number', 'Each states a quantity and a limit. After a run it reads met, not met or not run, with the margin.'],
      ['An origin for every value', 'Each is marked confirmed, assumed or missing, says where it came from, and names the analyses that use it.'],
      ['Access before flight', 'See when each target comes into view of the planned orbit before anything is flown.'],
      ['Templates from published needs', 'Crop monitoring at 70 m, from the GEOGLAM requirements table. Flood mapping at 100 m with a daily revisit, from the CEOS observation strategy.'],
    ],
  },
  {
    id: 'design', name: 'Design', ask: 'What craft', screen: 'design',
    body: 'Choose a structure and fill it from a catalogue of components. The budgets follow every change, and the spacecraft is drawn from the stated dimensions of its parts.',
    facts: [
      ['A catalogue of 121 parts', 'Most are reference designs, and four are cameras that Simera Sense sells. Each value says where it came from, or that it was assumed.'],
      ['Budgets as you build', 'Mass, power, data, thermal and the others are worked out again with each part.'],
      ['Fit, checked', 'A part that collides with another, protrudes or blocks a view is named, with the reason.'],
      ['What is yours', 'Enter the values a camera or radar maker does not publish, and import a glTF model for the look of the spacecraft. The model never changes the physics.'],
    ],
  },
  {
    id: 'simulate', name: 'Simulate', ask: 'What happens', screen: 'world', second: 'telemetry',
    body: 'The spacecraft flies on one clock. Its orbit decides its light and its contacts, its light decides its power and temperature, and together they decide whether it can take the picture and send it down.',
    facts: [
      ['Repeatable', 'Fly the same mission again and you get the same flight. We flew one twice and compared every sample and every pixel. None differed.'],
      ['Recorded as it flies', 'Each second of this flight kept 83 quantities, and every event between them is listed: 1,485 of them.'],
      ['Manoeuvres', 'A burn is flown as it was planned, and the propellant it uses is counted.'],
    ],
  },
  {
    id: 'analyze', name: 'Analyze', ask: 'Did it do the job, and why not', screen: 'compare', second: 'pictures',
    body: 'The run is judged one requirement at a time, with the reason beside each verdict. Behind the verdicts is the whole record, so that a signal can be followed back to its cause.',
    facts: [
      ['Comparison', 'Set two flights side by side and see what moved. The two above differ in one setting: where the spacecraft points between tasks.'],
      ['Close approaches', 'The time, distance and relative speed of each nearest pass to a catalogued object.'],
      ['Simulated pictures', 'Formed over real ground measured by Sentinel-2 or by radar satellites, judged usable or not, and always marked as simulated.'],
      ['Exports', 'A report in HTML or Markdown, an Excel workbook, telemetry, events and opportunities as CSV, the run as JSON, or one bundle of everything.'],
    ],
  },
]

const NEEDS: Fact[] = [
  ['Computer', '64-bit Windows. Built and tested on Windows 11 Pro; Windows 10 has not been tested.'],
  ['Memory', 'The largest pictures can use up to 3 GB of it.'],
  ['Disk', '482 MB for the application. Earth data is extra: a square of 50 km around Kigali takes 201 MB.'],
  ['Network', 'None to fly a mission. It is used only to download Earth data and to update the catalogue of objects in orbit, when you ask.'],
  ['Licence', 'A key issued for each computer.'],
]
const LIMITS = [
  'It does not yet let you enter the mass or size of a part of your own. You choose the nearest in the catalogue.',
  'It does not read CAD assemblies.',
  'It does not model radiation or the temperature of single components.',
  'It gives no probability of collision, because the public catalogue does not state the uncertainty that would need.',
]

function Facts({ facts, stacked }: { facts: Fact[]; stacked?: boolean }) {
  return (
    <dl className={stacked ? 'rows' : 'grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4'}>
      {facts.map(([term, text]) => (
        <div key={term} className={stacked ? 'py-5' : undefined}>
          <dt className="font-medium">{term}</dt>
          <dd className="small mt-1.5 text-ink-2">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function Systems() {
  return (
    <>
      <section className="night" aria-labelledby="page">
        <div className="wrap pt-[clamp(3.5rem,7vw,6.5rem)] pb-[clamp(4rem,8vw,7rem)]">
          <div className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-[1.25fr_1fr]">
            <h1 id="page" className="headline max-w-[13ch]">Validate your mission before you engineer.</h1>
            <div>
              <p className="lead max-w-[34em]">IkirereSim is desktop software for mission engineering. State the mission, assemble the spacecraft, fly it, and read a verdict against every requirement, while the design is still cheap to change.</p>
              <p className="mt-7"><Link to="/contact" className="button solid">Request a pilot</Link></p>
            </div>
          </div>
          <div id="film" className="mt-[clamp(3rem,5vw,4.5rem)]"><Film name="ikirere-sim" title="IkirereSim: one mission from a sentence to a verdict" length="1:34" /></div>
        </div>
      </section>

      <div id="sim" className="bench sheet landing">
        {STEPS.map(s => (
          <section key={s.id} className="step wrap" aria-labelledby={s.id}>
            <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[1fr_1.15fr]">
              <div>
                <h2 id={s.id} className="heading">{s.name}</h2>
                <p className="lead">{s.ask}</p>
              </div>
              <p className="lead max-w-[38em] text-ink">{s.body}</p>
            </div>
            <div className="window mt-10"><Screen name={s.screen} /></div>
            <div className={s.second ? 'mt-10 grid gap-x-14 gap-y-10 lg:grid-cols-[1.5fr_1fr]' : 'mt-10'}>
              {s.second && <div className="window self-start"><Screen name={s.second} sizes="(min-width: 90rem) 47rem, (min-width: 64rem) 54vw, 92vw" /></div>}
              <Facts facts={s.facts} stacked={Boolean(s.second)} />
            </div>
          </section>
        ))}
      </div>

      <section className="bench band" aria-labelledby="needs">
        <div className="wrap grid gap-x-16 gap-y-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h2 id="needs" className="heading">What it takes to run it.</h2>
            <dl className="rows mt-9">
              {NEEDS.map(([term, text]) => (
                <div key={term} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[7.5rem_1fr]">
                  <dt className="font-medium">{term}</dt><dd className="text-ink-2">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="heading">What it does not do.</h2>
            <ul className="rows mt-9 text-ink-2">{LIMITS.map(l => <li key={l} className="py-4">{l}</li>)}</ul>
            <p className="mt-7 max-w-[36em] text-ink-2">
              It complements specialist tools and formal verification, and replaces neither. <Link to="/evidence" className="link text-ink">How each of its {MODELS.length} models was checked, and what none has been compared with</Link>
            </p>
          </div>
        </div>
      </section>

      <section id="orbit" className="night band landing" aria-labelledby="orbit-title">
        <div className="wrap">
          <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.35fr]">
            <div>
              <h2 id="orbit-title" className="heading">IkirereOrbit</h2>
              <p className="lead mt-1 text-ink">What is already up there</p>
              <p className="mt-6 max-w-[34em] text-ink-2">Orbital intelligence for an environment that is filling up. Follow catalogued objects as they move, see how close two of them will come, and keep sight of what surrounds a spacecraft.</p>
              <p className="mt-7"><a href="https://orbit.ikirere.com" target="_blank" rel="noopener" className="button">Open IkirereOrbit</a></p>
            </div>
            <Film name="ikirere-orbit" title="IkirereOrbit: following objects in orbit" length="1:00" />
          </div>

          <div className="mt-[clamp(4rem,8vw,7rem)] grid gap-x-16 gap-y-14 border-t border-line pt-[clamp(3rem,5vw,4.5rem)] lg:grid-cols-2">
            <div id="mesh" className="scroll-mt-8">
              <h2 className="heading">IkirereMesh</h2>
              <p className="lead mt-1 text-ink">Decisions made aboard, inside stated limits</p>
              <p className="mt-6 max-w-[36em] text-ink-2">Research and development, not a product yet. IkirereMesh studies how spacecraft can plan, coordinate and decide within constraints, and how to prove afterwards that what they did was safe. Simulating several spacecraft together is the next foundation for it.</p>
              <p className="mt-7"><Link to="/research" className="button">Our research</Link></p>
            </div>
            <div>
              <Link to="/hardware" className="group block">
                <img src={asset('/media/horizon-1.webp')} width={1600} height={900} loading="lazy" alt="The Horizon-1 concept: a flat spacecraft with its solar arrays deployed." className="w-full rounded-xl" />
                <h2 className="title mt-6 underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-line-2">Horizon-1, a spacecraft concept</h2>
                <p className="mt-1 max-w-[36em] text-ink-2">A flat satellite, 400&nbsp;×&nbsp;400&nbsp;×&nbsp;100&nbsp;mm, that explores the hardware these systems may one day run. Turn it, open it and inspect its seventeen subsystems.</p>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Closing title="Bring us a mission to validate.">Tell us the objective, the constraints and what you need to find out. We agree the scope of a technical evaluation with you before it starts.</Closing>
    </>
  )
}
