import { Link } from 'react-router'
import Closing from '../components/Closing'
import Film from '../components/Film'
import Screen, { type ScreenName } from '../components/Screen'
import { asset } from '../site'
import './systems.css'

type Fact = [string, string]
const STEPS: { id: string; name: string; ask: string; body: string; screen: ScreenName; second?: ScreenName; facts: Fact[] }[] = [
  {
    id: 'mission', name: 'Mission', ask: 'What must the satellite achieve?', screen: 'requirements',
    body: 'A mission begins as a sentence: what the satellite has to do, and over which ground. IkirereSim turns it into numbered requirements, and the flight is judged on each of them.',
    facts: [
      ['Requirements with a limit', 'After a flight each one reads met or not met, and by how much.'],
      ['Every number has an origin', 'You see where a value came from, and whether it is confirmed or still assumed.'],
      ['See the passes first', 'Find out when the satellite comes over each place before you fly anything.'],
      ['Ready-made missions', 'Start from one, such as watching crops or mapping floods, and make it yours.'],
    ],
  },
  {
    id: 'design', name: 'Design', ask: 'What will do it?', screen: 'design',
    body: 'Choose a structure and fill it from a catalogue of parts. You see the satellite in 3D, and its mass, power and data are worked out again after every change.',
    facts: [
      ['A catalogue of 121 parts', 'Cameras, batteries, solar arrays, radios and more. Most are reference designs, and four are cameras that Simera Sense sells.'],
      ['Does it add up?', 'Mass, power, data and heat are checked as you build, and a shortfall is shown at once.'],
      ['Does it fit?', 'A part that collides with another, sticks out or blocks a view is named, with the reason.'],
      ['Make it look like yours', 'Import a 3D model of your own satellite, and fill in the figures that a camera or radar maker does not publish.'],
    ],
  },
  {
    id: 'simulate', name: 'Simulate', ask: 'What happens in orbit?', screen: 'simulate', second: 'telemetry',
    body: 'Fly the whole mission. The orbit decides when the satellite has light, and when it can talk to the ground. The light decides its power and its temperature. Together they decide whether it can take the picture and send it home.',
    facts: [
      ['Watch it, or read it', 'Follow the flight around the Earth, or follow any quantity as a chart.'],
      ['Go back to any moment', 'The whole flight is recorded, second by second.'],
      ['The same every time', 'Fly the same mission again and you get the same flight, so a difference is always something that you changed.'],
      ['Changes of orbit', 'Plan a manoeuvre, and see the propellant it uses.'],
    ],
  },
  {
    id: 'analyze', name: 'Analyze', ask: 'Did it do its job?', screen: 'evaluate', second: 'pictures',
    body: 'Every requirement gets a verdict, with the reason beside it. Behind the verdicts is the record of the whole flight, so that you can follow a problem back to its cause.',
    facts: [
      ['Compare two flights', 'See what changed and what it did. The two above differ in one setting: where the satellite points between pictures.'],
      ['See its pictures', 'Simulated over real measurements of the ground, and judged good enough to use or not.'],
      ['Close approaches', 'See how near the satellite comes to other objects in orbit, and when.'],
      ['Take it with you', 'A written report, an Excel workbook and the complete data of the flight.'],
    ],
  },
]

const NEEDS: Fact[] = [
  ['Computer', 'Windows 11, 64-bit.'],
  ['Memory', 'Up to 3 GB for the largest pictures.'],
  ['Disk', 'About 500 MB for the application, and about 200 MB of ground data for an area the size of a city.'],
  ['Internet', 'Not needed to fly a mission. It is used to download ground data, and the list of objects in orbit, when you ask.'],
  ['Licence', 'A key for each computer.'],
  ['Exports', 'HTML, Markdown, Excel, CSV and JSON.'],
]
const LIMITS = [
  'It does not yet take the mass or size of a part of your own. You choose the nearest in the catalogue.',
  'It does not read CAD assemblies.',
  'It does not model radiation, or the temperature of single components.',
  'It does not give a probability of collision.',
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
              <p className="lead max-w-[34em]">IkirereSim is software for designing a satellite and flying its mission on a computer before you build it. You see whether the design does its job while it is still cheap to change.</p>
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

      <section className="bench band landing" id="needs" aria-labelledby="needs-title">
        <div className="wrap grid gap-x-16 gap-y-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h2 id="needs-title" className="heading">What it takes to run it.</h2>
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
              It works beside your specialist tools and formal verification, and replaces neither. <Link to="/evidence" className="link text-ink">See how each of its calculations was checked</Link>
            </p>
          </div>
        </div>
      </section>

      <Closing title="Bring us a mission to validate.">Tell us what your satellite has to do. We agree with you which questions the pilot will answer, and then we fly it.</Closing>

      <section id="orbit" className="bench sheet band landing" aria-labelledby="orbit-title">
        <div className="wrap">
          <p className="lead mb-[clamp(2.5rem,5vw,4rem)] border-b border-line pb-6 text-ink">Other work at Ikirere</p>
          <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.35fr]">
            <div>
              <h2 id="orbit-title" className="heading">IkirereOrbit</h2>
              <p className="lead mt-1 text-ink">See what is already in orbit</p>
              <p className="mt-6 max-w-[34em] text-ink-2">Follow satellites and debris as they move, see how close two of them will come, and keep sight of what surrounds a spacecraft.</p>
              <p className="mt-7"><a href="https://orbit.ikirere.com" target="_blank" rel="noopener" className="button">Open IkirereOrbit</a></p>
            </div>
            <Film name="ikirere-orbit" title="IkirereOrbit: following objects in orbit" length="1:00" />
          </div>

          <div className="mt-[clamp(4rem,8vw,7rem)] grid gap-x-16 gap-y-14 border-t border-line pt-[clamp(3rem,5vw,4.5rem)] lg:grid-cols-2">
            <div id="mesh" className="scroll-mt-8">
              <h2 className="heading">IkirereMesh</h2>
              <p className="lead mt-1 text-ink">Satellites that decide for themselves, within set limits</p>
              <p className="mt-6 max-w-[36em] text-ink-2">Research, and not a product yet. IkirereMesh studies how satellites can plan, work together and decide without waiting for the ground, and how to show afterwards that what they did was safe.</p>
              <p className="mt-7"><Link to="/research" className="button">Our research</Link></p>
            </div>
            <div>
              <Link to="/hardware" className="group block">
                <img src={asset('/media/horizon-1.webp')} width={1600} height={900} loading="lazy" alt="The Horizon-1 concept: a flat spacecraft with its solar arrays deployed." className="w-full rounded-xl" />
                <h2 className="title mt-6 underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-line-2">Horizon-1, a spacecraft concept</h2>
                <p className="mt-1 max-w-[36em] text-ink-2">A flat satellite, 400&nbsp;×&nbsp;400&nbsp;×&nbsp;100&nbsp;mm, that explores the hardware these systems may one day run on. Turn it, open it and look inside.</p>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
