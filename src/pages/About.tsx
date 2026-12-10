import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, Split, Button, SectionHead, CellGrid, Cell, Reveal } from '../components/ui'

const team = [
  {
    name: 'Jason Quist', role: 'Founder & CEO', photo: '/jason-ggle.jpg',
    bio: 'Software engineer and applied AI and autonomous-systems builder with experience across reinforcement learning, multi-agent systems, simulation and orbital intelligence. Jason leads Ikirere’s software architecture, autonomous systems and product engineering.',
  },
  {
    name: 'Mayank Jain Banda Mutha', role: 'Co-Founder & CTO', photo: '/mayank.jpeg',
    bio: 'Aerospace engineer with industry experience at Dhruva Space and Cosmoserve Space across spacecraft engineering, mission systems and hardware development. Mayank leads spacecraft architecture, flight systems and hardware engineering.',
  },
]

export default function About() {
  usePageSEO({ title: 'About', description: 'Ikirere is a research and engineering company building mission software, orbital intelligence, autonomous systems and future spacecraft infrastructure.', path: '/about' })

  return (
    <>
      <Hero image="/media/orbital-sunrise.webp" title="Ikirere" subtitle="Building the infrastructure for autonomous space systems." credit="ISS073-E-1068530 · NASA" />

      <Statement title="Space Operations Are Becoming a Systems Problem.">
        <p>Spacecraft are becoming more capable, fleets are becoming larger and the orbital environment is becoming more complex. Engineering, orbital awareness and mission operations are still handled across disconnected systems. Ikirere is building a common architecture across those layers.</p>
      </Statement>

      <CellGrid cols={4}>
        <Cell kicker="Engineer" title="IkirereSim">Mission engineering, digital twin and spacecraft simulation.</Cell>
        <Cell kicker="Understand" title="IkirereOrbit">Space domain awareness, orbital intelligence and conjunction analysis.</Cell>
        <Cell kicker="Operate" title="IkirereMesh">Autonomous decision-making, coordination and fleet operations.</Cell>
        <Cell kicker="Fly" title="Spacecraft Systems">The physical infrastructure these systems are designed to support and ultimately operate.</Cell>
      </CellGrid>

      <div id="vision" className="scroll-mt-24" />
      <Split
        eyebrow="Vision"
        title="Autonomous Multipurpose Orbital Infrastructure"
        image="/media/africa-night.webp"
        imageAlt="Africa, Europe and the Middle East at night"
      >
        <p>A coordinated fleet of multipurpose spacecraft providing telecommunications, Earth observation and security capability. Customers access the capability they need without carrying the full burden of designing, launching and operating dedicated spacecraft.</p>
      </Split>

      <CellGrid cols={3}>
        <Cell kicker="Connectivity" title="Telecommunications">Voice and data connectivity, with coverage where terrestrial infrastructure is limited or uneconomic.</Cell>
        <Cell kicker="Intelligence" title="Earth Observation">Agricultural and crop intelligence, environmental and climate monitoring, infrastructure mapping and logistics.</Cell>
        <Cell kicker="Sovereignty" title="Security & Defense">Persistent monitoring, situational awareness and strategic, sovereign space capability.</Cell>
      </CellGrid>

      <SectionHead eyebrow="Leadership" title="Founded by Engineers Building for Orbit" />
      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-px bg-line">
          {team.map(p => (
            <Reveal key={p.name} className="bg-white p-6 md:p-12 flex flex-col sm:flex-row gap-8">
              <div className="media shrink-0 w-full sm:w-[180px] aspect-[4/5] !bg-mist">
                <img src={p.photo} alt={p.name} loading="lazy" className="grayscale" />
              </div>
              <div>
                <h3 className="text-[1.75rem] font-medium tracking-[-0.02em] leading-tight">{p.name}</h3>
                <p className="mono text-ink-3 mt-2 mb-5">{p.role}</p>
                <p className="text-[15.5px] leading-relaxed text-ink-2">{p.bio}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <SectionHead eyebrow="Philosophy" title="Build. Validate. Operate.">
        <p>We work from physics, engineering constraints and real operational requirements, building systems that can be tested, measured and progressively trusted with more responsibility.</p>
      </SectionHead>
      <CellGrid cols={4}>
        <Cell kicker="01" title="Physics First">Systems must remain grounded in the physical environment in which spacecraft operate.</Cell>
        <Cell kicker="02" title="Operationally Useful">A technically impressive feature that does not improve a real mission is not enough.</Cell>
        <Cell kicker="03" title="Autonomy With Control">Autonomous systems must operate within clear safety and mission constraints.</Cell>
        <Cell kicker="04" title="Long-Term Architecture">Every layer should strengthen the infrastructure needed for larger fleets and more complex missions.</Cell>
      </CellGrid>

      <Split tint eyebrow="Long term" title="The Ambition Is Infrastructure." image="/media/night-limb.webp" cta={<Button to="/contact" variant="solid">Contact us</Button>}>
        <p>Not a single software product. Not a single satellite. The systems required to engineer, understand and operate increasingly autonomous spacecraft.</p>
      </Split>
    </>
  )
}
