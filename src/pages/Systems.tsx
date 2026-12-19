import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { usePageSEO } from '../hooks/usePageSEO'
import { Statement, Split, Button, SectionHead, CellGrid, Cell, Reveal, Chip, MediaBox } from '../components/ui'
import { Horizon, Globe } from '../components/Lazy3D'
import MeshOps from '../components/MeshOps'

const tabs = [
  {
    id: 'sim', name: 'IkirereSim', role: 'Engineer',
    title: 'The mission validation sandbox',
    body: 'Configure a spacecraft, define mission conditions, run deterministic simulations and investigate the consequences of assumptions before detailed engineering.',
    lines: ['Configure the spacecraft.', 'Run the mission.', 'Change an assumption.', 'See the consequence.'],
    view: 'sim',
    caps: ['Mission design', 'Subsystem modelling', 'Power & thermal', 'Attitude & comms', 'Validation'],
  },
  {
    id: 'orbit', name: 'IkirereOrbit', role: 'Understand',
    title: 'Space Domain Awareness & Orbital Intelligence',
    body: 'Operational intelligence for an increasingly crowded orbital environment. Track objects, analyse conjunction risk, understand mission context and maintain awareness around spacecraft operations.',
    lines: ['Where is everything right now?', 'How close will two objects get?', 'What does that mean for the mission?'],
    view: 'orbit',
    caps: ['Live propagation', 'Conjunction screening', 'Orbital classification', 'Coverage & windows', 'Risk modelling'],
    href: 'https://orbit.ikirere.com',
  },
  {
    id: 'mesh', name: 'IkirereMesh', role: 'Future R&D',
    title: 'Autonomous Spacecraft Operations',
    body: 'Research and development toward constrained autonomous decision-making, coordination and fleet operations. Multi-spacecraft simulation is the next foundation for this work.',
    lines: ['Plan.', 'Coordinate.', 'Decide within constraints.', 'Prove it was safe.'],
    view: 'mesh',
    caps: ['Multi-satellite scheduling', 'Collision avoidance', 'Fuel-aware manoeuvres', 'Anomaly response', 'RL coordination'],
  },
]

export default function Systems() {
  usePageSEO({ title: 'IkirereSim', description: 'Explore IkirereSim, the mission validation sandbox for satellite builders, and our longer-term orbital systems research.', path: '/systems' })
  const [active, setActive] = useState(0)
  const { hash } = useLocation()
  useEffect(() => {
    const i = tabs.findIndex(x => `#${x.id}` === hash)
    if (i >= 0) setActive(i)
  }, [hash])
  const t = tabs[active]

  return (
    <>
      <section className="bg-[#e5e8eb] pt-36 pb-16 md:pt-44 md:pb-24 hair-b"><div className="max-w-[1440px] mx-auto px-6 md:px-12"><p className="mono text-[#365a6c] mb-5">IkirereSim</p><h1 className="display text-[clamp(2.8rem,5vw,5.4rem)] max-w-[15ch]">Validate your mission before you engineer.</h1><p className="body-lg mt-6 max-w-[48ch]">Configure. Simulate. Examine outcomes. Investigate mission risk before detailed design and manufacturing.</p><div className="mt-8"><Button to="/contact" variant="solid">Request a pilot</Button></div></div></section>

      <Statement title="A practical starting point for mission engineering.">
        <p>IkirereSim is our current product. It gives teams a sandbox to test initial mission concepts before investing in deeper engineering. IkirereOrbit and IkirereMesh represent complementary tools and a longer-term research direction.</p>
      </Statement>

      {/* Tabbed product explorer */}
      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 pb-10"><Reveal>
          <p className="mono flex items-center gap-2 mb-5"><span className="inline-block w-[7px] h-[7px] bg-ink" />Systems</p>
          <h2 className="h-section">Explore IkirereSim and our research</h2>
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
              {t.href ? <Button href={t.href}>Open {t.name}</Button> : <Button to="/contact">Request a pilot</Button>}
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
        eyebrow="Long-term spacecraft research"
        title="Horizon-1 concept"
        media={<MediaBox><Horizon /></MediaBox>}
        cta={<Button to="/hardware" arrow>Explore the spacecraft</Button>}
      >
        <p>A 12U XL flat-sat concept exploring the longer-term physical infrastructure our systems may support. Seventeen inspectable subsystems, from deployable arrays to propulsion.</p>
      </Split>

      <SectionHead eyebrow="Principles" title="Engineering Principles" />
      <CellGrid cols={4}>
        <Cell kicker="01" title="Physics First">Systems stay grounded in the physical environment spacecraft actually operate in.</Cell>
        <Cell kicker="02" title="Operationally Useful">A technically impressive feature that does not improve a real mission is not enough.</Cell>
        <Cell kicker="03" title="Verifiable Safety">Autonomous decisions run inside clear safety and mission constraints, and can be audited.</Cell>
        <Cell kicker="04" title="Simulation to Flight">Simulation informs subsequent engineering, verification and eventual flight testing.</Cell>
      </CellGrid>

      <Split tint eyebrow="Work with us" title="Bring us a mission to validate" image="/media/horizon.webp" cta={<Button to="/contact" variant="solid">Start a conversation</Button>}>
        <p>Tell us your mission objectives, constraints and evaluation needs. We can establish a scoped technical evaluation.</p>
      </Split>
    </>
  )
}
