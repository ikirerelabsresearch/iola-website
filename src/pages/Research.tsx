import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, Split, Button, SectionHead, Reveal, Chip, MediaBox } from '../components/ui'
import { Horizon } from '../components/Lazy3D'

const areas = [
  { t: 'Orbital Dynamics & Mission Simulation', s: 'Active research', d: 'Propagation, manoeuvres, orbital environments, mission geometry and spacecraft behaviour.' },
  { t: 'Spacecraft Systems Modelling', s: 'Active research', d: 'Power, thermal, communications, attitude, payload and subsystem interactions.' },
  { t: 'Autonomous Mission Systems', s: 'Research & development', d: 'Planning, coordination, decision-making, learning and safe autonomous operations.' },
  { t: 'Space Domain Awareness', s: 'Active research', d: 'Orbital traffic, conjunction risk, object behaviour and operational context.' },
  { t: 'Simulation-to-Flight Systems', s: 'Research & development', d: 'Keeping simulation, ground software and future flight systems technically coherent.' },
]

const current = ['Spacecraft digital twins', 'Orbital propagation and manoeuvre modelling', 'Autonomous spacecraft decision systems', 'Multi-agent coordination', 'Conjunction and orbital-risk analysis', 'Spacecraft subsystem modelling', 'Simulation-to-flight interfaces', 'Mission-control systems']

export default function Research() {
  usePageSEO({ title: 'Research', description: 'Ikirere investigates the engineering problems that determine how spacecraft are designed, operated and trusted with increasing autonomy.', path: '/research' })

  return (
    <>
      <Hero image="/media/cubesat-release.webp" title={<>Research at the Frontier<br />of Autonomous Space Systems</>} subtitle="Research before flight." />

      <Statement title="Research Must Change What We Can Build.">
        <p>Our research is tied directly to the systems we engineer. We focus on problems where better models, algorithms or architectures materially improve spacecraft design, mission operations or autonomous decision-making.</p>
      </Statement>

      <section className="hair-b">
        <div className="max-w-[880px] mx-auto px-6 py-16 md:py-24">
          <Reveal><h2 className="h-section mb-14">Core research areas</h2></Reveal>
          <div className="space-y-12">
            {areas.map(a => (
              <Reveal key={a.t}>
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <h3 className="text-[1.6rem] md:text-[1.85rem] font-medium tracking-[-0.02em] leading-tight">{a.t}</h3>
                  <Chip>{a.s}</Chip>
                </div>
                <p className="body-lg">{a.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Split eyebrow="Current work" title="What We Are Working On" media={<MediaBox><Horizon /></MediaBox>} cta={<Button to="/systems">See the systems</Button>}>
        <p>Current research supports IkirereSim, IkirereOrbit, IkirereMesh and the spacecraft systems that connect them.</p>
        <ul className="pt-2 space-y-1.5">
          {current.map(c => <li key={c} className="flex gap-3 text-[15.5px]"><span className="mt-[9px] w-[5px] h-[5px] bg-ink shrink-0" />{c}</li>)}
        </ul>
      </Split>

      <SectionHead eyebrow="Collaboration" title="Research With Us">
        <p>We collaborate with universities, laboratories, aerospace teams and independent researchers. We are most interested in work that produces validated models, real mission studies, experimental results, publishable technical work, and systems that can move toward operational use.</p>
      </SectionHead>

      <Split tint flip eyebrow="Get in touch" title="Discuss a Research Collaboration" image="/media/lake-albert.webp" cta={<Button href="mailto:research@ikirere.com" variant="solid">research@ikirere.com</Button>}>
        <p>Tell us the problem, the data you have and what a useful result would look like.</p>
      </Split>
    </>
  )
}
