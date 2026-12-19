import { usePageSEO } from '../hooks/usePageSEO'
import { Statement, Split, Button, SectionHead, CellGrid, Cell, Reveal } from '../components/ui'

const team = [
  {
    name: 'Jason Quist', role: 'Founder & CEO', photo: '/jason-quist.jpg',
    bio: 'Software engineer and applied AI and autonomous-systems builder with experience across reinforcement learning, multi-agent systems, simulation and orbital intelligence. Jason leads Ikirere’s software architecture, autonomous systems and product engineering.',
  },
  {
    name: 'Mayank Jain Banda Mutha', role: 'Co-Founder & CTO', photo: '/mayank-jain.jpg',
    bio: 'Aerospace engineer with industry experience at Dhruva Space and Cosmoserve Space across spacecraft engineering, mission systems and hardware development. Mayank leads spacecraft architecture, flight systems and hardware engineering.',
  },
  {
    name: 'Alph Doamekpor', role: 'Aerospace Engineering & Operations Advisor', photo: '/alph-doamekpor.webp',
    bio: 'Alph advises Ikirere on spacecraft engineering, mission operations and how to verify simulation results. He brings more than 30 years of experience across NASA, ESA, EUMETSAT, ATG Europe and the UK government.',
  },
  {
    name: 'TJ Yen', role: 'Commercialization & Capital Advisor', photo: '/tj-yen.webp',
    bio: 'TJ is an angel investor who brings investors together to back early-stage companies. He advises Ikirere on fundraising, customer acquisition and turning technical evaluations into paid pilots.',
  },
]

export default function About() {
  usePageSEO({ title: 'About', description: 'Ikirere Orbital Labs builds mission validation software for satellite builders, with long-term research in autonomous spacecraft systems.', path: '/about' })

  return (
    <>
      <section className="bg-[#e5e8eb] pt-36 pb-16 md:pt-44 md:pb-24 hair-b"><div className="max-w-[1440px] mx-auto px-6 md:px-12"><h1 className="display text-[clamp(2.8rem,5vw,5rem)] max-w-[17ch]">Engineering the future of space, starting with simulation.</h1><p className="body-lg mt-6 max-w-[50ch]">Ikirere Orbital Labs builds mission validation software for satellite builders.</p></div></section>

      <Statement title="Mission validation comes first.">
        <p>Our immediate work is IkirereSim: the mission validation sandbox where satellite builders can investigate mission and spacecraft concepts before detailed design. Over time, the same engineering foundation can support multi-spacecraft simulation and autonomous operations.</p>
      </Statement>

      <CellGrid cols={4}>
        <Cell kicker="Current product" title="IkirereSim">Early mission validation and spacecraft simulation.</Cell>
        <Cell kicker="Complementary platform" title="IkirereOrbit">Space domain awareness, orbital intelligence and conjunction analysis.</Cell>
        <Cell kicker="Future R&D" title="IkirereMesh">Autonomous decision-making, coordination and fleet operations.</Cell>
        <Cell kicker="Long-term vision" title="Spacecraft Systems">The physical infrastructure these systems are designed to support and ultimately operate.</Cell>
      </CellGrid>

      <div id="vision" className="scroll-mt-24" />
      <Split
        eyebrow="Vision"
        title="Our long-term vision: autonomous orbital infrastructure"
        image="/media/africa-night.webp"
        imageAlt="Africa, Europe and the Middle East at night"
      >
        <p>Our long-term ambition is a coordinated fleet of multipurpose spacecraft providing telecommunications, Earth observation and security capability. Customers access the capability they need without carrying the full burden of designing, launching and operating dedicated spacecraft.</p>
      </Split>

      <CellGrid cols={3}>
        <Cell kicker="Connectivity" title="Telecommunications">Voice and data connectivity, with coverage where terrestrial infrastructure is limited or uneconomic.</Cell>
        <Cell kicker="Intelligence" title="Earth Observation">Agricultural and crop intelligence, environmental and climate monitoring, infrastructure mapping and logistics.</Cell>
        <Cell kicker="Sovereignty" title="Security & Defense">Persistent monitoring, situational awareness and strategic, sovereign space capability.</Cell>
      </CellGrid>

      <SectionHead eyebrow="Leadership" title="Founders and Advisors" />
      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-px bg-line">
          {team.map(p => (
            <Reveal key={p.name} className="bg-white p-6 md:p-12 flex flex-col sm:flex-row gap-8">
              <div className="media shrink-0 w-full sm:w-[180px] aspect-[4/5] !bg-mist">
                <img className={p.role.endsWith('Advisor') ? '!object-contain !bg-white' : undefined} src={p.photo} alt={p.name} loading="lazy" />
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
