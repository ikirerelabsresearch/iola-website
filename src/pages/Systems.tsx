import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, Split, Button, SectionHead, CellGrid, Cell, Reveal, Chip, MediaBox } from '../components/ui'
import { Horizon, Globe } from '../components/Lazy3D'
import MeshOps from '../components/MeshOps'

const tabs = [
  {
    id: 'sim', name: 'IkirereSim', role: 'Engineer',
    title: 'Spacecraft Design & Simulation',
    body: 'IkirereSim is available for preliminary spacecraft design and mission engineering. Configure spacecraft, simulate mission requirements, compare engineering trade-offs and review results before detailed development.',
    lines: ['Define your mission.', 'Configure your spacecraft.', 'Run and compare simulations.', 'Refine the design.'],
    view: 'sim',
    caps: ['Mission planning', 'Spacecraft design', 'Power & thermal', 'Payload & communications', 'Engineering analysis'],
  },
  {
    id: 'orbit', name: 'IkirereOrbit', role: 'Understand',
    title: 'Orbital Awareness & Tracking',
    body: 'IkirereOrbit provides an interactive view of the orbital environment using live orbital datasets. Explore satellite positions and predicted trajectories, examine potential close approaches and understand mission context.',
    lines: ['Explore tracked satellites.', 'Screen for close approaches.', 'Understand orbital conditions.'],
    view: 'orbit',
    caps: ['Orbital tracking', 'Conjunction screening', 'Orbit visualisation', 'Contact analysis', 'Risk assessment'],
    href: 'https://orbit.ikirere.com',
  },
  {
    id: 'mesh', name: 'IkirereMesh', role: 'Operate',
    title: 'Distributed Onboard Autonomy',
    body: 'IkirereMesh is an onboard autonomy runtime in development. It is designed to let spacecraft share mission objectives, coordinate tasks and allocate resources within defined operational constraints. Software testing is underway, with distributed hardware validation next.',
    lines: ['Set a shared mission objective.', 'Coordinate tasks across spacecraft.', 'Respect resource and safety limits.', 'Record decisions for review.'],
    view: 'mesh',
    caps: ['Fleet task allocation', 'Resource coordination', 'Mission constraints', 'Distributed decisions', 'Software testing'],
  },
]

export default function Systems() {
  usePageSEO({ title: 'Systems', description: 'Explore IkirereSim for mission design, IkirereOrbit for orbital awareness and IkirereMesh for onboard autonomy.', path: '/systems' })
  const [active, setActive] = useState(0)
  const { hash } = useLocation()
  useEffect(() => {
    const i = tabs.findIndex(x => `#${x.id}` === hash)
    if (i >= 0) setActive(i)
  }, [hash])
  const t = tabs[active]

  return (
    <>
      <Hero image="/media/fleet-deploy.webp" title="Software for Spacecraft Missions" subtitle="Design missions before flight. Develop autonomy for operations in orbit." />

      <Statement title="From Engineering on the Ground to Coordination in Orbit">
        <p>Our products address different stages of a spacecraft mission. IkirereSim supports early engineering decisions, IkirereOrbit helps teams understand the orbital environment, and IkirereMesh is designed for future onboard coordination.</p>
      </Statement>

      {/* Tabbed product explorer */}
      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 pb-10"><Reveal>
          <p className="mono flex items-center gap-2 mb-5"><span className="inline-block w-[7px] h-[7px] bg-ink" />Systems</p>
          <h2 className="h-section">Explore Our Products</h2>
        </Reveal></div>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pb-12">
          <div className="grid grid-cols-3 border border-line">
            {tabs.map((x, i) => (
              <button key={x.id} id={x.id} onClick={() => setActive(i)}
                className={`scroll-mt-28 text-left px-4 md:px-6 py-4 text-[15px] md:text-[17px] transition-colors ${i ? 'hair-l' : ''} ${i === active ? 'bg-chip' : 'hover:bg-mist'}`}>
                <span className="mono text-[11px] text-ink-3 block mb-1">0{i + 1} — {x.role}</span>
                {x.name}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 border border-t-0 border-line">
            <div className="lg:col-span-4 p-6 md:p-8 lg:hair-r">
              <h3 className="text-[1.75rem] leading-tight tracking-[-0.02em] font-medium mb-4">{t.title}</h3>
              <p className="text-[16px] leading-relaxed text-ink-2 mb-5">{t.body}</p>
              <div className="space-y-0.5 mb-6">{t.lines.map(l => <p key={l} className="text-[16px] font-medium">{l}</p>)}</div>
              <div className="flex flex-wrap gap-2 mb-8">{t.caps.map(c => <Chip key={c}>{c}</Chip>)}</div>
              {t.href ? <Button href={t.href}>Open {t.name}</Button> : <Button to="/contact">Request a demo</Button>}
            </div>
            <div className="lg:col-span-8 relative min-h-[380px] lg:min-h-[560px] bg-[#05070c]">
              <div className="absolute inset-0">
                {t.view === 'sim' && <><video key="sim" className="absolute inset-0 w-full h-full object-contain" src="/media/ikirere-sim.mp4" poster="/media/ikirere-sim-poster.jpg" controls playsInline preload="metadata" /><a href="/media/ikirere-sim.mp4" download="Ikirere-Sim.mp4" className="absolute top-3 right-3 z-10 mono text-[11px] text-white/90 rounded-full bg-black/60 backdrop-blur border border-white/15 px-3 py-1.5 hover:bg-black/80">Download video ↓</a></>}
                {t.view === 'orbit' && <><video key="orbit" className="absolute inset-0 w-full h-full object-contain" src="/media/ikirere-orbit.mp4" poster="/media/ikirere-orbit-poster.jpg" controls playsInline preload="metadata" /><a href="/media/ikirere-orbit.mp4" download="Ikirere-Orbit.mp4" className="absolute top-3 right-3 z-10 mono text-[11px] text-white/90 rounded-full bg-black/60 backdrop-blur border border-white/15 px-3 py-1.5 hover:bg-black/80">Download video ↓</a></>}
                {t.view === 'mesh' && <><Globe key="mesh" mode="fleet" /><MeshOps /></>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Split
        eyebrow="Spacecraft systems"
        title="Horizon-1"
        media={<MediaBox><Horizon /></MediaBox>}
        cta={<Button to="/hardware" arrow>Explore the spacecraft</Button>}
      >
        <p>Horizon-1 is our 12U XL flat-sat design concept for future multipurpose missions. Explore the modular structure, power, avionics, payload and communications systems.</p>
      </Split>

      <SectionHead eyebrow="Principles" title="How We Engineer" />
      <CellGrid cols={4}>
        <Cell kicker="01" title="Grounded in Physics">Models account for the physical environment and the limits of spacecraft hardware.</Cell>
        <Cell kicker="02" title="Mission Value">We focus on decisions that improve mission planning and operations.</Cell>
        <Cell kicker="03" title="Bounded Autonomy">We design autonomy around explicit mission constraints and reviewable decisions.</Cell>
        <Cell kicker="04" title="Test Before Flight">We use simulations and reference comparisons to guide development, with hardware and flight validation as subsequent steps.</Cell>
      </CellGrid>

      <Split tint eyebrow="Work with us" title="Let’s Discuss Your Next Mission" image="/media/horizon.webp" cta={<Button to="/contact" variant="solid">Start a conversation</Button>}>
        <p>Bring us a mission concept or engineering challenge. We can demonstrate the software and explore a focused technical evaluation.</p>
      </Split>
    </>
  )
}
