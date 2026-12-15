import { usePageSEO } from '../hooks/usePageSEO'
import { Hero, Statement, Split, Button, SectionHead, CellGrid, Cell, Reveal } from '../components/ui'

const areas = [
  'Spacecraft engineering', 'Orbital mechanics', 'Simulation and numerical methods', 'Software engineering',
  'Autonomous systems', 'Machine learning', 'Reinforcement learning', 'Embedded and flight software',
  'Communications systems', 'Spacecraft power and thermal', 'Attitude determination and control', 'Ground systems',
  'Mission operations', 'Aerospace systems engineering',
]

export default function Careers() {
  usePageSEO({ title: 'Careers', description: 'Explore opportunities to build spacecraft, mission software and autonomous systems with Ikirere.', path: '/careers' })

  return (
    <>
      <Hero image="/media/rwasat-1.webp" title="Build Spacecraft and the Software Behind Them" subtitle="Join our work in aerospace engineering, simulation and autonomous systems.">
        <Button href="mailto:research@ikirere.com?subject=Ikirere%20%E2%80%94%20" variant="light">Introduce yourself</Button>
      </Hero>

      <Statement title="Work Across Software and Aerospace">
        <p>We develop mission software, onboard autonomy and spacecraft concepts. Engineers work directly on the problems that take these systems from early designs toward flight.</p>
      </Statement>

      <SectionHead eyebrow="Engineering disciplines" title="Areas of Interest" />
      <section className="hair-b">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-line">
          {areas.map((a, i) => (
            <Reveal key={a} className="bg-white px-6 md:px-10 py-7 flex items-baseline gap-4">
              <span className="mono text-[11px] text-ink-3">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[1.1rem] tracking-[-0.01em]">{a}</span>
            </Reveal>
          ))}
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="bg-white hidden lg:block" />)}
        </div>
      </section>

      <SectionHead eyebrow="Culture" title="What Matters Here" />
      <CellGrid cols={3}>
        <Cell title="Technical expertise">Understand your discipline and learn quickly across others.</Cell>
        <Cell title="Engineering judgement">Use evidence to test assumptions and make practical design choices.</Cell>
        <Cell title="Ownership">Take responsibility for a problem from investigation through implementation.</Cell>
      </CellGrid>

      <Split eyebrow="Long term" title="Work That Leads to Flight" image="/media/cubesat-release.webp">
        <p>Our goal is to bring software into mission-engineering teams, validate autonomy on hardware and ultimately fly our own spacecraft.</p>
      </Split>

      <Split tint flip eyebrow="Apply" title="Introduce Yourself to Ikirere" image="/media/horizon.webp"
        cta={<Button href="mailto:research@ikirere.com?subject=Ikirere%20%E2%80%94%20" variant="solid">Send a note</Button>}>
        <p>Tell us about your work at <a className="underline underline-offset-4" href="mailto:research@ikirere.com">research@ikirere.com</a> Include what you have built, your interests and links to relevant work.</p>
      </Split>
    </>
  )
}
