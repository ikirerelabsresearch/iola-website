import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Split, Button, SectionHead, CellGrid, Cell, Reveal, Eyebrow, Statement } from '../components/ui'
import News from '../components/News'

const stack = [
  { k: '01 — Engineer', name: 'IkirereSim', title: 'Mission Engineering & Digital Twin', body: 'A physics-first spacecraft engineering environment for mission design, simulation, system analysis and validation.', to: '/systems#sim' },
  { k: '02 — Understand', name: 'IkirereOrbit', title: 'Space Domain Awareness', body: 'Track objects, analyse conjunction risk and maintain awareness around spacecraft operations in an increasingly crowded orbit.', to: '/systems#orbit' },
  { k: '03 — Operate', name: 'IkirereMesh', title: 'Autonomous Spacecraft Operations', body: 'The autonomy layer for spacecraft decision-making, coordination and fleet operations.', to: '/systems#mesh' },
]

const customers = [
  { t: 'Spacecraft Companies', d: 'Mission design, digital twins, system modelling and engineering workflows.' },
  { t: 'Satellite Operators', d: 'Orbital intelligence, conjunction analysis and operational awareness.' },
  { t: 'Research & Universities', d: 'Orbital mechanics, spacecraft simulation and autonomous-system research.' },
  { t: 'Government & Defense', d: 'Mission systems, sovereign space capability and autonomous operations.' },
]

export default function Home() {
  usePageSEO({ title: '', description: 'Ikirere builds mission engineering, orbital intelligence and autonomous systems for spacecraft and satellite fleets.', path: '/' })

  return (
    <>
      <Hero
        tall align="center"
        image="/media/hero-earth-night.webp"
        title={<>Autonomous Infrastructure<br />for Space Operations</>}
        subtitle="Mission engineering, orbital intelligence and autonomous systems for spacecraft and satellite fleets."
        credit="ISS072-E-922 · NASA"
      >
        <Button to="/systems" variant="light" arrow>Explore our systems</Button>
        <Button href="https://orbit.ikirere.com" variant="light">Open IkirereOrbit</Button>
      </Hero>

      <Split
        eyebrow="The space operating stack"
        title="Built for Spacecraft, From Design to Operations"
        image="/media/horizon-1.webp"
        imageAlt="Horizon-1 spacecraft digital twin"
        cta={<Button to="/systems">Learn more</Button>}
      >
        <p>Modern spacecraft need more than isolated engineering tools. Ikirere brings mission simulation, orbital intelligence and autonomous operations onto one technical foundation for spacecraft teams, operators and future fleets.</p>
      </Split>

      <Split
        flip
        eyebrow="Our vision"
        title="The End State Is Physical"
        image="/media/earth-observation.webp"
        imageAlt="Sahara from low Earth orbit"
        cta={<Button to="/about#vision">Learn more</Button>}
      >
        <p>We are building toward autonomous multipurpose spacecraft operating as shared orbital infrastructure: one coordinated fleet delivering communications, Earth observation and security capability, without every customer building and operating an entire satellite system.</p>
      </Split>

      <Split
        eyebrow="Space domain awareness"
        title="Know What Is Up There. Know What Happens Next."
        image="/media/orbit-station.webp"
        imageAlt="Earth's limb at night from the International Space Station"
        cta={<><Button href="https://orbit.ikirere.com">Open IkirereOrbit</Button></>}
      >
        <p>IkirereOrbit ingests live orbital data, propagates every tracked object and screens for conjunctions continuously, turning a crowded sky into operational intelligence for spacecraft teams.</p>
      </Split>

      <Split
        flip
        eyebrow="Research"
        title="Research Before Flight"
        image="/media/cubesat-release.webp"
        imageAlt="CubeSat deployed into Earth orbit"
        cta={<Button to="/research">Learn more</Button>}
      >
        <p>We investigate the engineering problems that decide how spacecraft are designed, operated and trusted with increasing autonomy. Every research direction must strengthen a system we intend to build, validate or fly.</p>
      </Split>

      <SectionHead eyebrow="One operating architecture" title="Engineer. Understand. Operate." right={<Button to="/systems">All systems</Button>} />
      <CellGrid cols={3}>
        {stack.map(s => (
          <Cell key={s.name} kicker={s.k} title={<>{s.name}<span className="block text-ink-3 text-[1.05rem] mt-1">{s.title}</span></>}
            footer={<Button to={s.to} arrow>Explore</Button>}>
            {s.body}
          </Cell>
        ))}
      </CellGrid>

      <Statement title="Built for Teams Operating in Space">
        <p>Ikirere works with organisations designing spacecraft, operating missions, conducting space research and building national or commercial space capability.</p>
      </Statement>
      <CellGrid cols={4}>
        {customers.map(c => <Cell key={c.t} title={c.t}>{c.d}</Cell>)}
      </CellGrid>

      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-12 pb-4"><Reveal><Eyebrow>Our partners</Eyebrow></Reveal></div>
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-px bg-line hair-t">
          {[
            { n: 'Kingdom Built Technologies', d: 'Jointly advancing IkirereOrbit, combining orbital intelligence with broader mission and operational capabilities.' },
            { n: 'Tirion Industries', d: 'Extending satellite and space-domain capability into multi-domain defense intelligence through Tirion’s Archangel platform.' },
          ].map(p => (
            <Reveal key={p.n} className="bg-white p-6 md:p-12 min-h-[220px] flex flex-col justify-between">
              <p className="text-[clamp(1.6rem,2.4vw,2.2rem)] font-medium tracking-[-0.02em] text-ink/90">{p.n}</p>
              <p className="text-[15.5px] text-ink-2 max-w-[52ch] mt-8">{p.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <News />

      <Split
        tint
        eyebrow="Careers"
        title="Build Systems That Operate in Space."
        image="/media/rwasat-1.webp"
        imageAlt="RWASAT-1, Rwanda’s first satellite, deployed from the ISS"
        cta={<Button to="/careers" variant="solid">Join us</Button>}
      >
        <p>Small team. Large technical surface. Spacecraft engineering, orbital mechanics, autonomy, simulation and mission operations. Engineers here work close to the actual problem, not several layers removed from it.</p>
      </Split>
    </>
  )
}
