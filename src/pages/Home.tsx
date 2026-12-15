import { usePageSEO } from '../hooks/usePageSEO'
import { Split, Button, SectionHead, CellGrid, Cell, Reveal, Eyebrow, Statement, MediaBox } from '../components/ui'
import { Horizon, Globe } from '../components/Lazy3D'
import News from '../components/News'

const stack = [
  { k: '01 — Engineer', name: 'IkirereSim', title: 'Spacecraft Design & Simulation', body: 'Design spacecraft, simulate missions and compare engineering choices before building hardware.', to: '/systems#sim' },
  { k: '02 — Understand', name: 'IkirereOrbit', title: 'Orbital Awareness', body: 'Explore satellite trajectories and screen for close approaches using orbital data.', to: '/systems#orbit' },
  { k: '03 — Operate', name: 'IkirereMesh', title: 'Onboard Satellite Autonomy', body: 'An onboard runtime in development that enables spacecraft to coordinate tasks within mission constraints.', to: '/systems#mesh' },
]

const customers = [
  { t: 'Spacecraft Companies', d: 'Explore mission concepts and assess spacecraft designs before detailed engineering.' },
  { t: 'Satellite Operators', d: 'Understand orbital traffic and explore future fleet coordination.' },
  { t: 'Research & Universities', d: 'Model spacecraft, run experiments and teach mission engineering.' },
  { t: 'Government & Defense', d: 'Explore national space missions and future satellite services.' },
]

const ticker = ['Spacecraft design', 'Mission simulation', 'Orbital awareness', 'Mission planning', 'Onboard autonomy', 'Fleet coordination', 'Engineering trade-offs', 'Flight validation', 'Earth observation', 'Telecommunications', 'Space missions']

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
          <h1 className="display rise text-[clamp(2.7rem,5.6vw,5.6rem)]">Building autonomous multipurpose satellites.</h1>
          <p className="rise-2 mt-6 text-[clamp(1.05rem,1.35vw,1.3rem)] text-white/80 max-w-[46ch] leading-relaxed">
            We build the software to design and simulate satellites today, and the autonomy to help them work together in orbit tomorrow.
          </p>
          <div className="rise-3 mt-10 flex gap-3 flex-wrap">
            <Button to="/systems" variant="light" arrow>Explore our products</Button>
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
  usePageSEO({ title: '', description: 'Ikirere develops spacecraft design and simulation software, onboard autonomy and future multipurpose satellites.', path: '/' })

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
        eyebrow="Our approach"
        title="From Mission Concept to Spacecraft"
        media={<MediaBox><Horizon /></MediaBox>}
        cta={<><Button to="/systems">Learn more</Button><Button to="/hardware" arrow>Explore Horizon-1</Button></>}
      >
        <p>Space missions begin long before launch. IkirereSim helps teams explore designs, test mission requirements and identify trade-offs before building hardware. With IkirereMesh, we are developing the autonomy needed for coordinated satellite operations.</p>
        <p className="text-[15px] text-ink-3">Explore Horizon-1, our multipurpose spacecraft concept. Drag to rotate or double-tap to inspect its assembly.</p>
      </Split>

      <Split
        flip
        eyebrow="Our vision"
        title="One Fleet. Multiple Missions."
        media={<MediaBox><Globe mode="fleet" /></MediaBox>}
        cta={<Button to="/about#vision">Learn more</Button>}
      >
        <p>Our goal is a fleet of satellites designed to work together and serve multiple applications, from Earth observation to communications. Customers could access the services they need without owning a dedicated satellite for every mission.</p>
      </Split>

      <Split
        eyebrow="Orbital awareness"
        title="Understand the Environment Around Your Spacecraft"
        media={<MediaBox><Globe mode="traffic" /></MediaBox>}
        cta={<Button href="https://orbit.ikirere.com">Open IkirereOrbit</Button>}
      >
        <p>IkirereOrbit makes orbital data easier to explore. Follow satellite trajectories, examine predicted close approaches and understand the environment in which missions operate.</p>
      </Split>

      <Split
        flip
        eyebrow="Research"
        title="Engineering for Flight"
        image="/media/cubesat-release.webp"
        imageAlt="CubeSat deployed into Earth orbit"
        cta={<Button to="/research">Learn more</Button>}
      >
        <p>Our research improves the models behind mission simulation and the algorithms behind spacecraft autonomy. We test against independent references and work toward flight validation.</p>
      </Split>

      <SectionHead eyebrow="Our products" title="Software for Spacecraft Missions" right={<Button to="/systems">Explore products</Button>} />
      <CellGrid cols={3}>
        {stack.map(s => (
          <Cell key={s.name} kicker={s.k} title={<>{s.name}<span className="block text-ink-3 text-[1.05rem] mt-1">{s.title}</span></>}
            footer={<Button to={s.to} arrow>Explore</Button>}>
            {s.body}
          </Cell>
        ))}
      </CellGrid>

      <Statement title="Who We Build For">
        <p>We help satellite teams explore mission concepts and engineering decisions, and work with operators and research organisations on the next generation of spacecraft.</p>
      </Statement>
      <CellGrid cols={4}>
        {customers.map(c => <Cell key={c.t} title={c.t}>{c.d}</Cell>)}
      </CellGrid>

      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-12 pb-4"><Reveal><Eyebrow>Our partners</Eyebrow></Reveal></div>
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-px bg-line hair-t">
          {[
            { n: 'Kingdom Built Technologies', logo: '', d: 'Collaborating on IkirereOrbit and software for orbital awareness and mission operations.' },
            { n: 'Tirion Industries', d: 'Exploring applications of space-derived information through Tirion’s Archangel platform.', logo: '/media/tirion-mark.webp' },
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
        title="Build the Next Generation of Spacecraft"
        image="/media/rwasat-1.webp"
        imageAlt="A CubeSat released into orbit"
        cta={<Button to="/careers" variant="solid">Join us</Button>}
      >
        <p>Join a team working across aerospace engineering, software and AI, from mission simulation to the spacecraft we intend to fly.</p>
      </Split>
    </>
  )
}
