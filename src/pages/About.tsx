import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, Split, Button, SectionHead, CellGrid, Cell, Reveal } from '../components/ui'

const team = [
  {
    name: 'Jason Quist', role: 'Co-Founder & CEO', photo: '/jason-quist.jpg',
    bio: 'Software engineer and AI researcher working across reinforcement learning, multi-agent systems and simulation. Jason leads company strategy, product development and autonomy engineering.',
  },
  {
    name: 'Mayank Jain Banda Mutha', role: 'Co-Founder & CTO', photo: '/mayank-jain.jpg',
    bio: 'Aerospace engineer with spacecraft development experience at Dhruva Space and Cosmoserve Space. Mayank leads spacecraft architecture, flight systems and hardware engineering.',
  },
]

export default function About() {
  usePageSEO({ title: 'About', description: 'Ikirere Orbital Labs is building autonomous multipurpose satellites, starting with mission-engineering software and onboard autonomy.', path: '/about' })

  return (
    <>
      <Hero image="/media/orbital-sunrise.webp" title="Ikirere" subtitle="Building autonomous multipurpose satellites." />

      <Statement title="Building Satellites That Work Together">
        <p>We founded Ikirere to make it possible for satellites to serve more than one mission and coordinate their work. We are starting with software that helps teams design and simulate spacecraft, then developing the onboard autonomy needed for future fleets.</p>
      </Statement>

      <CellGrid cols={4}>
        <Cell kicker="Engineer" title="IkirereSim">Design spacecraft and simulate mission concepts before flight.</Cell>
        <Cell kicker="Understand" title="IkirereOrbit">Explore satellite trajectories and orbital traffic.</Cell>
        <Cell kicker="Operate" title="IkirereMesh">Developing onboard autonomy for coordinated satellite missions.</Cell>
        <Cell kicker="Fly" title="Spacecraft Systems">Developing multipurpose spacecraft concepts for future flight demonstrations.</Cell>
      </CellGrid>

      <div id="vision" className="scroll-mt-24" />
      <Split
        eyebrow="Vision"
        title="A Shared Fleet for Multiple Missions"
        image="/media/africa-night.webp"
        imageAlt="Africa, Europe and the Middle East at night"
      >
        <p>We envision a coordinated fleet providing Earth observation, communications and other space-based services. Organisations could access capabilities as needed instead of developing and operating a separate spacecraft for each application.</p>
      </Split>

      <CellGrid cols={3}>
        <Cell kicker="Connectivity" title="Telecommunications">Future satellite voice and data services for areas where terrestrial networks are limited.</Cell>
        <Cell kicker="Intelligence" title="Earth Observation">Future observation services for agriculture, environmental monitoring, mapping and logistics.</Cell>
        <Cell kicker="Sovereignty" title="Security & Defense">Future space-based services supporting national resilience and situational awareness.</Cell>
      </CellGrid>

      <SectionHead eyebrow="Leadership" title="Our Founders" />
      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-px bg-line">
          {team.map(p => (
            <Reveal key={p.name} className="bg-white p-6 md:p-12 flex flex-col sm:flex-row gap-8">
              <div className="media shrink-0 w-full sm:w-[180px] aspect-[4/5] !bg-mist">
                <img src={p.photo} alt={p.name} loading="lazy" />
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

      <SectionHead eyebrow="Philosophy" title="Our Engineering Approach">
        <p>We build around mission requirements, test models against references and expand autonomy as the evidence supports it.</p>
      </SectionHead>
      <CellGrid cols={4}>
        <Cell kicker="01" title="Physics First">Respect the physical limits of spacecraft and their environment.</Cell>
        <Cell kicker="02" title="Operationally Useful">Focus on capabilities that help teams make better mission decisions.</Cell>
        <Cell kicker="03" title="Autonomy With Control">Develop autonomy within explicit safety and mission constraints.</Cell>
        <Cell kicker="04" title="Long-Term Architecture">Build software and hardware that support our path to coordinated fleets.</Cell>
      </CellGrid>

      <Split tint eyebrow="Long term" title="From Software to Satellites" image="/media/night-limb.webp" cta={<Button to="/contact" variant="solid">Contact us</Button>}>
        <p>We begin with mission-engineering software, develop distributed onboard autonomy, and aim to build and operate our own multipurpose satellites.</p>
      </Split>
    </>
  )
}
