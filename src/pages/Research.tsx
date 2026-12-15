import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, Split, Button, SectionHead, Reveal, Chip, MediaBox } from '../components/ui'
import { Horizon } from '../components/Lazy3D'

const areas = [
  { t: 'Orbital Dynamics & Mission Simulation', s: 'Active research', d: 'Predicting spacecraft trajectories and mission access, and checking model accuracy against independent references.' },
  { t: 'Spacecraft Systems Modelling', s: 'Active research', d: 'Understanding how power, temperature, pointing, payloads and communications affect a mission.' },
  { t: 'Autonomous Mission Systems', s: 'Research & development', d: 'Developing distributed planning and decision-making under spacecraft resource and safety constraints.' },
  { t: 'Space Domain Awareness', s: 'Active research', d: 'Modelling orbital traffic and identifying potential close approaches.' },
  { t: 'Simulation-to-Flight Systems', s: 'Research & development', d: 'Developing repeatable tests and interfaces that support eventual hardware and flight validation.' },
]

const current = ['Spacecraft simulation models', 'Orbital propagation and manoeuvre modelling', 'Autonomous spacecraft decision systems', 'Multi-agent coordination', 'Conjunction and orbital-risk analysis', 'Spacecraft subsystem modelling', 'Hardware validation interfaces', 'Mission-control systems']

export default function Research() {
  usePageSEO({ title: 'Research', description: 'Research in spacecraft simulation, orbital mechanics and distributed autonomy.', path: '/research' })

  return (
    <>
      <Hero image="/media/cubesat-release.webp" title={<>Research for the Next Generation<br />of Spacecraft</>} subtitle="Better models and a path to flight." />

      <Statement title="Research That Improves Our Products">
        <p>We investigate the physics and algorithms behind IkirereSim, IkirereOrbit and IkirereMesh. Our focus is improving engineering decisions, documenting model limits and developing dependable onboard autonomy.</p>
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

      <Split eyebrow="Current work" title="Current Research" media={<MediaBox><Horizon /></MediaBox>} cta={<Button to="/systems">See the systems</Button>}>
        <p>Our current work supports mission simulation and distributed autonomy, from reference comparisons to future hardware tests.</p>
        <ul className="pt-2 space-y-1.5">
          {current.map(c => <li key={c} className="flex gap-3 text-[15.5px]"><span className="mt-[9px] w-[5px] h-[5px] bg-ink shrink-0" />{c}</li>)}
        </ul>
      </Split>

      <SectionHead eyebrow="Collaboration" title="Collaborate on Research">
        <p>We welcome collaborations with universities, laboratories and aerospace teams on reproducible model comparisons, mission studies, experimental research and technologies with a practical path to use.</p>
      </SectionHead>

      <Split tint flip eyebrow="Get in touch" title="Discuss a Research Collaboration" image="/media/lake-albert.webp" cta={<Button href="mailto:research@ikirere.com" variant="solid">research@ikirere.com</Button>}>
        <p>Share your research question, available data and the outcome you want to achieve.</p>
      </Split>
    </>
  )
}
