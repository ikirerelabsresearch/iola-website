import { Link } from 'react-router'
import Closing from '../components/Closing'
import PageHead from '../components/PageHead'
import Portrait from '../components/Portrait'
import { TEAM } from '../data/team'
import { asset } from '../site'

const CAPABILITIES = [
  ['Define requirements', 'Turn mission objectives into numbered, measurable requirements.'],
  ['Make informed design decisions', 'Compare spacecraft configurations on mass, power, data and thermal performance.'],
  ['Validate the mission', 'Simulate the complete mission, and see which requirements the design meets and with what margin.'],
  ['Keep the evidence', 'Export reports and mission data that support your design reviews.'],
]
const PRINCIPLES = [
  ['Physics first', 'Every result starts from the physical environment in which spacecraft operate.'],
  ['Operationally useful', 'A technically impressive feature that does not improve a real mission is not enough.'],
  ['Traceable by design', 'Engineers can follow a result to its inputs, its model and the evidence behind that model.'],
  ['Built for engineering teams', 'The software supports the judgement of the engineers who use it, and fits the way they work.'],
]

export default function About() {
  return (
    <>
      <section className="bench" aria-label="Introduction">
        <PageHead title="Building the software infrastructure behind better satellite missions.">
          <p>We develop engineering software that helps satellite builders make informed design decisions, validate mission requirements and reduce risk before manufacturing.</p>
          <p className="mt-7"><Link to="/systems" className="button">Explore IkirereSim</Link></p>
        </PageHead>
      </section>

      <section className="bench sheet band" aria-labelledby="team">
        <div className="wrap">
          <h2 id="team" className="heading">Founders and advisors</h2>
          <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map(p => (
              <li key={p.name}>
                <Portrait person={p} className="w-44" />
                <h3 className="title mt-5">{p.name}</h3>
                <p className="small text-ink-3">{p.role}</p>
                <p className="small mt-4 text-ink-2">{p.bio}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="purpose" className="night landing relative isolate overflow-hidden" aria-labelledby="purpose-title">
        {/* The picture is black around the Earth. Screened over the surface, its edges disappear. */}
        <img src={asset('/media/africa-night-1920.webp')} srcSet={`${asset('/media/africa-night-1080.webp')} 1080w, ${asset('/media/africa-night-1920.webp')} 1920w, ${asset('/media/africa-night.webp')} 3840w`} sizes="(min-width: 64rem) 120vw, 200vw"
          width={3840} height={2156} loading="lazy" alt="" className="absolute top-0 left-1/2 -z-10 h-[26rem] w-auto max-w-none -translate-x-[38%] mix-blend-screen sm:h-[34rem] lg:h-full lg:-translate-x-[24%]" />
        <div className="wrap band">
          <div className="pt-[20.5rem] sm:pt-[27rem] lg:w-1/2 lg:pt-0 lg:pr-12">
            <h2 id="purpose-title" className="heading max-w-[15ch]">Better decisions, before the expensive ones.</h2>
            <p className="lead mt-7">The decisions that determine a mission’s outcome are made long before launch. IkirereSim gives engineering teams the means to test them first.</p>
            <dl className="rows mt-12">
              {CAPABILITIES.map(([name, text]) => (
                <div key={name} className="py-5"><dt className="title">{name}</dt><dd className="mt-1 text-ink-2">{text}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="bench band" aria-labelledby="principles">
        <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <h2 id="principles" className="heading">Design. Simulate. Validate.</h2>
            <p className="mt-6 max-w-[34em] text-ink-2">We work from physics, engineering constraints and real operational requirements, and build software that can be tested, measured and trusted.</p>
          </div>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {PRINCIPLES.map(([name, text]) => <div key={name} className="border-t border-line pt-5"><dt className="title">{name}</dt><dd className="mt-2 text-ink-2">{text}</dd></div>)}
          </dl>
        </div>
      </section>

      <Closing title="Planning a satellite mission?">See how IkirereSim can support your team, from first requirements to a validated design.</Closing>
    </>
  )
}
