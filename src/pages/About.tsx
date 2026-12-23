import Closing from '../components/Closing'
import PageHead from '../components/PageHead'
import { asset } from '../site'

const TEAM = [
  {
    name: 'Jason Quist', role: 'Founder and CEO', photo: '/jason-quist.jpg', size: [896, 1096], crop: 'object-[50%_30%] scale-[1.12]',
    bio: 'Software engineer and applied AI and autonomous-systems builder with experience across reinforcement learning, multi-agent systems, simulation and orbital intelligence. Jason leads Ikirere’s software architecture, autonomous systems and product engineering.',
  },
  {
    name: 'Mayank Jain Banda Mutha', role: 'Co-Founder and CTO', photo: '/mayank-jain.jpg', size: [1122, 1402], crop: 'object-top origin-[50%_24%] scale-[1.75]',
    bio: 'Aerospace engineer with industry experience at Dhruva Space and Cosmoserve Space across spacecraft engineering, mission systems and hardware development. Mayank leads spacecraft architecture, flight systems and hardware engineering.',
  },
  {
    name: 'Alph Doamekpor', role: 'Aerospace Engineering and Operations Advisor', photo: '/alph-doamekpor.webp', size: [500, 500], crop: '',
    bio: 'Alph advises Ikirere on spacecraft engineering, mission operations and how to verify simulation results. He brings more than 30 years of experience across NASA, ESA, EUMETSAT, ATG Europe and the UK government.',
  },
  {
    name: 'TJ Yen', role: 'Commercialization and Capital Advisor', photo: '/tj-yen.webp', size: [435, 435], crop: '',
    bio: 'TJ is an angel investor who brings investors together to back early-stage companies. He advises Ikirere on fundraising, customer acquisition and turning technical evaluations into paid pilots.',
  },
]
const CAPABILITIES = [
  ['Telecommunications', 'Voice and data connectivity, with coverage where terrestrial infrastructure is limited or uneconomic.'],
  ['Earth observation', 'Agricultural and crop intelligence, environmental and climate monitoring, infrastructure mapping and logistics.'],
  ['Security and defense', 'Persistent monitoring, situational awareness and sovereign space capability.'],
]
const PRINCIPLES = [
  ['Physics first', 'Systems must remain grounded in the physical environment in which spacecraft operate.'],
  ['Operationally useful', 'A technically impressive feature that does not improve a real mission is not enough.'],
  ['Autonomy with control', 'Autonomous systems must operate within clear safety and mission constraints.'],
  ['Long-term architecture', 'Every layer should strengthen the infrastructure needed for larger fleets and more complex missions.'],
]

export default function About() {
  return (
    <>
      <section className="bench" aria-label="Introduction">
        <PageHead title="Engineering the future of space, starting with simulation.">Ikirere Orbital Labs builds mission validation software for satellite builders.</PageHead>
        <div className="wrap pb-[clamp(4.5rem,9vw,8.5rem)]">
          <div className="grid gap-x-16 gap-y-6 border-t border-line pt-[clamp(2.5rem,4vw,3.5rem)] lg:grid-cols-[1fr_1.7fr]">
            <h2 className="title">Why simulation comes first</h2>
            <div className="thesis max-w-[33em] space-y-[1em]">
              <p>Every great expansion of civilization has been preceded by the construction of infrastructure. Roads carried commerce before nations became industrial powers. Electrical grids made the twentieth century possible. The Internet became the operating infrastructure of the digital age. Space will prove no different.</p>
              <p>The question is no longer whether more machines will inhabit orbit, but how those machines shall be understood, tested, governed and entrusted with increasingly independent operations.</p>
              <p>Our work begins with software because software establishes capability before hardware establishes presence.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="vision" className="night landing relative isolate overflow-hidden" aria-labelledby="vision-title">
        {/* The picture is black around the Earth. Screened over the surface, its edges disappear. */}
        <img src={asset('/media/africa-night-1920.webp')} srcSet={`${asset('/media/africa-night-1080.webp')} 1080w, ${asset('/media/africa-night-1920.webp')} 1920w, ${asset('/media/africa-night.webp')} 3840w`} sizes="(min-width: 64rem) 120vw, 200vw"
          width={3840} height={2156} loading="lazy" alt="" className="absolute top-0 left-1/2 -z-10 h-[26rem] w-auto max-w-none -translate-x-[38%] mix-blend-screen sm:h-[34rem] lg:h-full lg:-translate-x-[24%]" />
        <div className="wrap band">
          <div className="pt-[20.5rem] sm:pt-[27rem] lg:w-1/2 lg:pt-0 lg:pr-12">
            <h2 id="vision-title" className="heading max-w-[15ch]">Our long-term vision: autonomous orbital infrastructure.</h2>
            <p className="lead mt-7">A coordinated fleet of multipurpose spacecraft that provides telecommunications, Earth observation and security. Customers use the capability they need without carrying the full burden of designing, launching and operating spacecraft of their own.</p>
            <dl className="rows mt-12">
              {CAPABILITIES.map(([name, text]) => (
                <div key={name} className="py-5"><dt className="title">{name}</dt><dd className="mt-1 text-ink-2">{text}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="bench sheet band" aria-labelledby="team">
        <div className="wrap">
          <h2 id="team" className="heading">Founders and advisors</h2>
          <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map(p => (
              <li key={p.name}>
                <div className="aspect-square w-44 overflow-hidden rounded-full bg-raised-2">
                  <img src={asset(p.photo)} width={p.size[0]} height={p.size[1]} alt={p.name} loading="lazy" className={`h-full w-full object-cover ${p.crop}`} />
                </div>
                <h3 className="title mt-5">{p.name}</h3>
                <p className="small text-ink-3">{p.role}</p>
                <p className="small mt-4 text-ink-2">{p.bio}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bench band" aria-labelledby="principles">
        <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <h2 id="principles" className="heading">Build. Validate. Operate.</h2>
            <p className="mt-6 max-w-[34em] text-ink-2">We work from physics, engineering constraints and real operational requirements, building systems that can be tested, measured and progressively trusted with more responsibility.</p>
          </div>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {PRINCIPLES.map(([name, text]) => <div key={name} className="border-t border-line pt-5"><dt className="title">{name}</dt><dd className="mt-2 text-ink-2">{text}</dd></div>)}
          </dl>
          <div className="lg:col-span-2 mt-4 grid gap-x-16 gap-y-5 border-t border-line pt-10 lg:grid-cols-[1fr_1.7fr]">
            <h2 className="title">Partners</h2>
            <p className="max-w-[46em] text-ink-2">Ikirere works with technology partners in the United States: Kingdom Built Technologies, on IkirereOrbit and orbital intelligence, and Tirion Industries, bringing satellite and space-domain capability into defense and security intelligence.</p>
          </div>
        </div>
      </section>

      <Closing title="The ambition is infrastructure." action="Contact us">Not a single software product, and not a single satellite, but the systems required to engineer, understand and operate increasingly autonomous spacecraft.</Closing>
    </>
  )
}
