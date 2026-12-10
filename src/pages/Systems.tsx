import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, Split, Button, SectionHead, CellGrid, Cell, Reveal, Chip, MediaBox } from '../components/ui'
import { Horizon, Globe } from '../components/Lazy3D'
import MeshOps from '../components/MeshOps'

const tabs = [
  {
    id: 'sim', name: 'IkirereSim', role: 'Engineer',
    title: 'Mission Engineering & Digital Twin',
    body: 'A physics-first spacecraft engineering environment for mission design, simulation, system analysis and validation.',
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
    id: 'mesh', name: 'IkirereMesh', role: 'Operate',
    title: 'Autonomous Spacecraft Operations',
    body: 'The autonomy layer for spacecraft decision-making, coordination and fleet operations. IkirereMesh brings mission context, spacecraft state and operational intelligence together to support increasingly autonomous space systems.',
    lines: ['Plan.', 'Coordinate.', 'Decide within constraints.', 'Prove it was safe.'],
    view: 'mesh',
    caps: ['Multi-satellite scheduling', 'Collision avoidance', 'Fuel-aware manoeuvres', 'Anomaly response', 'RL coordination'],
  },
]

export default function Systems() {
  usePageSEO({ title: 'Systems', description: 'IkirereSim, IkirereOrbit and IkirereMesh: one operating architecture for engineering, understanding and operating spacecraft.', path: '/systems' })
  const [active, setActive] = useState(0)
  const { hash } = useLocation()
  useEffect(() => {
    const i = tabs.findIndex(x => `#${x.id}` === hash)
    if (i >= 0) setActive(i)
  }, [hash])
  const t = tabs[active]

  return (
    <>
      <Hero image="/media/fleet-deploy.webp" title="One Operating Architecture for Space Systems" subtitle="Design. Simulate. Understand. Operate." />

      <Statement title="Spacecraft Engineering, Orbital Awareness and Operations, on One Foundation.">
        <p>These are often handled across disconnected tools and teams. Ikirere builds them as layers of a single architecture, so what is designed in simulation is what is tracked in orbit and what is ultimately operated autonomously.</p>
      </Statement>

      {/* Tabbed product explorer */}
      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 pb-10"><Reveal>
          <p className="mono flex items-center gap-2 mb-5"><span className="inline-block w-[7px] h-[7px] bg-ink" />Systems</p>
          <h2 className="h-section">Built for Spacecraft From Design to Operations</h2>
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
              {t.href ? <Button href={t.href}>Open {t.name}</Button> : <Button to="/contact">Request a briefing</Button>}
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
        <p>A 12U XL flat-sat concept: the physical infrastructure these systems are designed to support and ultimately operate. Seventeen inspectable subsystems, from deployable arrays to propulsion.</p>
      </Split>

      <SectionHead eyebrow="Principles" title="Autonomy With Control" />
      <CellGrid cols={4}>
        <Cell kicker="01" title="Physics First">Systems stay grounded in the physical environment spacecraft actually operate in.</Cell>
        <Cell kicker="02" title="Operationally Useful">A technically impressive feature that does not improve a real mission is not enough.</Cell>
        <Cell kicker="03" title="Verifiable Safety">Autonomous decisions run inside clear safety and mission constraints, and can be audited.</Cell>
        <Cell kicker="04" title="Simulation to Flight">What is validated in simulation is what reaches the ground segment and, ultimately, the spacecraft.</Cell>
      </CellGrid>

      <Split tint eyebrow="Work with us" title="Bring Us a Spacecraft, Mission or Operational Problem" image="/media/horizon.webp" cta={<Button to="/contact" variant="solid">Start a conversation</Button>}>
        <p>If the problem involves spacecraft simulation, orbital intelligence, autonomous operations or future orbital infrastructure, we should talk.</p>
      </Split>
    </>
  )
}
