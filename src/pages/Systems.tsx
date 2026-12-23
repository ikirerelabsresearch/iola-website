import { Link } from 'react-router'
import Closing from '../components/Closing'
import Film from '../components/Film'
import Screen, { type ScreenName } from '../components/Screen'
import './systems.css'

type Fact = [string, string]
const STEPS: { id: string; name: string; ask: string; body: string; screen: ScreenName; second?: ScreenName; facts: Fact[] }[] = [
  {
    id: 'mission', name: 'Mission', ask: 'Define your mission requirements', screen: 'requirements',
    body: 'Set the objectives, targets and constraints of the mission. IkirereSim turns them into numbered requirements, and evaluates every simulation against each one.',
    facts: [
      ['Quantified requirements', 'Each requirement carries a limit, and reads met or not met after a run, with its margin.'],
      ['Traceable inputs', 'Every value records its source, and whether it is confirmed or assumed.'],
      ['Access and pass planning', 'Determine when the spacecraft can see each target before running a full simulation.'],
      ['Mission templates', 'Start from an established mission type, such as crop monitoring or flood mapping, and adapt it.'],
    ],
  },
  {
    id: 'design', name: 'Design', ask: 'Configure your spacecraft', screen: 'design',
    body: 'Select a structure and equip it from the component catalogue. The 3D model and the engineering budgets update with every change.',
    facts: [
      ['Component catalogue', '121 components, from cameras and radios to batteries and solar arrays: mostly reference designs, with four commercial cameras from Simera Sense. Select the closest match to your hardware.'],
      ['Engineering budget analysis', 'Mass, power, data and thermal budgets are evaluated as you build, and shortfalls are flagged immediately.'],
      ['Configuration and compatibility checks', 'Collisions, components outside the envelope and obstructed fields of view are identified, each with its cause.'],
      ['Custom spacecraft geometry', 'Import a 3D model of your spacecraft for visualization, and enter camera or radar parameters that manufacturers do not publish.'],
    ],
  },
  {
    id: 'simulate', name: 'Simulate', ask: 'Simulate the complete mission', screen: 'simulate', second: 'telemetry',
    body: 'Orbit, attitude, power, thermal, data and communications run together on one timeline. Interactions between subsystems become visible while the design can still change.',
    facts: [
      ['Visualize mission performance', 'Follow the spacecraft in 3D, or plot any recorded quantity over time.'],
      ['Full mission replay', 'The mission is recorded second by second. Return to any moment.'],
      ['Reproducible simulation results', 'Identical inputs produce identical results, so every difference between two runs traces to a change you made.'],
      ['Manoeuvre planning', 'Plan orbit changes, and quantify the propellant they require.'],
    ],
  },
  {
    id: 'analyze', name: 'Analyze', ask: 'Evaluate performance against requirements', screen: 'evaluate', second: 'pictures',
    body: 'Every requirement receives a result, a margin and a reason. The complete mission record sits behind them, so your engineers can trace an issue to its cause.',
    facts: [
      ['Design comparison', 'Compare two simulations side by side. The two above differ in one setting: where the spacecraft points between images.'],
      ['Simulated payload imagery', 'Generated over measured ground data, and assessed for usability.'],
      ['Close-approach analysis', 'Identify how near the spacecraft comes to catalogued objects, and when.'],
      ['Export engineering evidence', 'A written report, an Excel workbook and the complete mission data.'],
    ],
  },
]

const NEEDS: Fact[] = [
  ['Computer', 'Windows 11, 64-bit.'],
  ['Memory', 'Up to 3 GB for the largest pictures.'],
  ['Disk', 'About 500 MB for the application, and about 200 MB of ground data for an area the size of a city.'],
  ['Internet', 'Not required to run simulations. Used on request to download ground data and the catalogue of objects in orbit.'],
  ['Licence', 'One key per computer.'],
  ['Exports', 'HTML, Markdown, Excel, CSV and JSON.'],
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
              <p className="lead max-w-[34em]">Design the spacecraft, simulate its mission and evaluate the results against your requirements on one platform, while the design is still inexpensive to change.</p>
              <p className="mt-7 flex flex-wrap gap-3"><Link to="/contact" className="button solid">Request a demo</Link><Link to="/contact?for=evaluation" className="button">Start a pilot</Link></p>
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

      <section className="bench band landing" id="needs" aria-labelledby="needs-title">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.35fr]">
          <div>
            <h2 id="needs-title" className="heading max-w-[13ch]">Deployment and system requirements</h2>
            <p className="mt-6 max-w-[32em] text-ink-2">IkirereSim runs on your own computers, alongside your specialist tools and formal verification process.</p>
            <p className="mt-6"><Link to="/evidence" className="link">Model coverage and validation</Link></p>
          </div>
          <dl className="rows">
            {NEEDS.map(([term, text]) => (
              <div key={term} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[7.5rem_1fr]">
                <dt className="font-medium">{term}</dt><dd className="text-ink-2">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Closing title="Evaluate IkirereSim on your own mission.">See the platform in a live demo, or start a pilot: guided, with your engineers using the software, or led by ours.</Closing>
    </>
  )
}
