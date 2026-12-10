import { usePageSEO } from '../hooks/usePageSEO'
import { Split, Button, SectionHead, CellGrid, Cell, Reveal, Eyebrow, Statement, MediaBox } from '../components/ui'
import { Horizon, Globe } from '../components/Lazy3D'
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

const ticker = ['Orbital propagation', 'Conjunction screening', 'Spacecraft digital twins', 'Mission design', 'Autonomous coordination', 'Fleet operations', 'Space domain awareness', 'Simulation to flight', 'Earth observation', 'Telecommunications', 'Sovereign capability']

function VideoHero() {
  return (
    <section className="relative overflow-hidden bg-[#03050a] text-white min-h-[100svh]">
      <video className="absolute inset-0 w-full h-full object-cover opacity-90 md:object-[35%_50%]" autoPlay muted loop playsInline preload="auto" poster="/media/earth-night-poster.jpg" aria-hidden>
        <source src="/media/earth-night-4k.mp4" type="video/mp4" media="(min-width: 1600px)" />
        <source src="/media/earth-night-1080.mp4" type="video/mp4" media="(min-width: 700px)" />
        <source src="/media/earth-night-720.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(3,5,10,.82) 0%, rgba(3,5,10,.45) 42%, rgba(3,5,10,.1) 70%), linear-gradient(180deg, rgba(3,5,10,.5) 0%, transparent 25%, transparent 70%, rgba(3,5,10,.85) 100%)' }} />
      <div className="scanline" />
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 min-h-[100svh] grid grid-cols-1 lg:grid-cols-12 items-center gap-6 pt-28 pb-16">
        <div className="lg:col-span-6">
          <div className="rise"><Eyebrow light>Ikirere Orbital Labs</Eyebrow></div>
          <h1 className="display rise text-[clamp(2.7rem,5.6vw,5.6rem)]">Autonomous Infrastructure for Space Operations</h1>
          <p className="rise-2 mt-6 text-[clamp(1.05rem,1.35vw,1.3rem)] text-white/80 max-w-[46ch] leading-relaxed">
            Mission engineering, orbital intelligence and autonomous systems for spacecraft and satellite fleets.
          </p>
          <div className="rise-3 mt-10 flex gap-3 flex-wrap">
            <Button to="/systems" variant="light" arrow>Explore our systems</Button>
            <Button href="https://orbit.ikirere.com" variant="light">Open IkirereOrbit</Button>
          </div>
        </div>
        <div className="lg:col-span-6 h-[46svh] lg:h-[72svh] rise-3 -mx-6 md:mx-0">
          <Horizon dark zoom={0.82} />
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  usePageSEO({ title: '', description: 'Ikirere builds mission engineering, orbital intelligence and autonomous systems for spacecraft and satellite fleets.', path: '/' })

  return (
    <>
      <VideoHero />

      <div className="bg-ink text-white/75 overflow-hidden py-4 border-t border-white/10" aria-hidden>
        <div className="marquee mono text-[12px]">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} className="flex items-center gap-6 pr-6 whitespace-nowrap"><span className="inline-block w-[6px] h-[6px] bg-solar" />{t}</span>
          ))}
        </div>
      </div>

      <Split
        eyebrow="The space operating stack"
        title="Built for Spacecraft, From Design to Operations"
        media={<MediaBox><Horizon /></MediaBox>}
        cta={<><Button to="/systems">Learn more</Button><Button to="/hardware" arrow>Open Horizon-1</Button></>}
      >
        <p>Modern spacecraft need more than isolated engineering tools. Ikirere brings mission simulation, orbital intelligence and autonomous operations onto one technical foundation for spacecraft teams, operators and future fleets.</p>
        <p className="text-[15px] text-ink-3">This is Horizon-1, our 12U XL flat-sat concept. Drag it. Double-tap to take it apart.</p>
      </Split>

      <Split
        flip
        eyebrow="Our vision"
        title="The End State Is Physical"
        media={<MediaBox><Globe mode="fleet" /></MediaBox>}
        cta={<Button to="/about#vision">Learn more</Button>}
      >
        <p>We are building toward autonomous multipurpose spacecraft operating as shared orbital infrastructure: one coordinated fleet delivering communications, Earth observation and security capability, without every customer building and operating an entire satellite system.</p>
      </Split>

      <Split
        eyebrow="Space domain awareness"
        title="Know What Is Up There. Know What Happens Next."
        media={<MediaBox><Globe mode="traffic" /></MediaBox>}
        cta={<Button href="https://orbit.ikirere.com">Open IkirereOrbit</Button>}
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
            { n: 'Kingdom Built Technologies', logo: '', d: 'Jointly advancing IkirereOrbit, combining orbital intelligence with broader mission and operational capabilities.' },
            { n: 'Tirion Industries', d: 'Extending satellite and space-domain capability into multi-domain defense intelligence through Tirion’s Archangel platform.', logo: '/media/tirion-mark.webp' },
          ].map(p => (
            <Reveal key={p.n} className="group bg-white p-6 md:p-12 min-h-[220px] flex flex-col justify-between hover:bg-mist transition-colors">
              <div className="flex items-center justify-between gap-6"><p className="text-[clamp(1.6rem,2.4vw,2.2rem)] font-medium tracking-[-0.02em] text-ink/90">{p.n}</p>{p.logo && <img src={p.logo} alt={`${p.n} logo`} loading="lazy" className="h-28 w-28 rounded-xl" />}</div>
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
        imageAlt="A CubeSat released into orbit"
        cta={<Button to="/careers" variant="solid">Join us</Button>}
      >
        <p>Small team. Large technical surface. Spacecraft engineering, orbital mechanics, autonomy, simulation and mission operations. Engineers here work close to the actual problem, not several layers removed from it.</p>
      </Split>
    </>
  )
}
